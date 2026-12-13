const { Op } = require("sequelize");
const { Conversation, Message, User, Room } = require("../models/index");

const USER_ATTRS = ["id", "name", "email", "role"];

const buildParticipants = (conv) => {
  const p = [];
  if (conv.user1) p.push(conv.user1.toJSON ? conv.user1.toJSON() : conv.user1);
  if (conv.user2) p.push(conv.user2.toJSON ? conv.user2.toJSON() : conv.user2);
  return p;
};

const CONV_INCLUDE = [
  { model: User, as: "user1", attributes: USER_ATTRS },
  { model: User, as: "user2", attributes: USER_ATTRS },
  { model: Room, as: "room", attributes: ["id", "title", "images", "price"] },
];

exports.getConversations = async (req, res) => {
  try {
    const myId = req.user.id;
    const conversations = await Conversation.findAll({
      where: { [Op.or]: [{ user1Id: myId }, { user2Id: myId }] },
      include: CONV_INCLUDE,
      order: [["lastMessageAt", "DESC"], ["id", "DESC"]],
    });

    // Deduplicate: Đảm bảo giữa 2 người chỉ có duy nhất 1 cuộc trò chuyện
    const seenPartners = new Set();
    const uniqueConversations = [];
    for (const c of conversations) {
      const otherId = String(c.user1Id) === String(myId) ? String(c.user2Id) : String(c.user1Id);
      if (!seenPartners.has(otherId)) {
        seenPartners.add(otherId);
        uniqueConversations.push(c);
      }
    }

    const convIds = uniqueConversations.map((c) => c.id);
    const unreadMap = {};
    if (convIds.length > 0) {
      const unreadMsgs = await Message.findAll({
        where: {
          conversation_id: convIds,
          sender_id: { [Op.ne]: myId },
          read: false,
        },
        attributes: ["conversation_id"],
      });
      for (const m of unreadMsgs) {
        unreadMap[m.conversation_id] = (unreadMap[m.conversation_id] || 0) + 1;
      }
    }

    const result = uniqueConversations.map((c) => ({
      ...c.toJSON(),
      participants: buildParticipants(c),
      unreadCount: { [myId]: unreadMap[c.id] || 0 },
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createConversation = async (req, res) => {
  try {
    const { userId, roomId } = req.body;
    const myId = req.user.id;
    const otherId = Number(userId);
    if (!otherId || isNaN(otherId)) {
      return res.status(400).json({ message: "Thiếu thông tin người nhận!" });
    }
    if (otherId === myId) {
      return res.status(400).json({ message: "Không thể tự nhắn tin với chính mình!" });
    }

    // Tìm tất cả các cuộc trò chuyện đã có giữa 2 người
    const existingList = await Conversation.findAll({
      where: {
        [Op.or]: [
          { user1Id: myId, user2Id: otherId },
          { user1Id: otherId, user2Id: myId },
        ],
      },
      order: [["lastMessageAt", "DESC"], ["id", "DESC"]],
      include: CONV_INCLUDE,
    });

    let conversation = existingList[0] || null;

    // Nếu có nhiều hơn 1 bản ghi trùng giữa 2 người, dọn dẹp các bản ghi rỗng
    if (existingList.length > 1) {
      for (let i = 1; i < existingList.length; i++) {
        const dupConv = existingList[i];
        const msgCount = await Message.count({ where: { conversation_id: dupConv.id } });
        if (msgCount === 0) {
          await Conversation.destroy({ where: { id: dupConv.id } });
        }
      }
    }

    if (!conversation) {
      conversation = await Conversation.create({
        user1Id: myId,
        user2Id: otherId,
        roomId: roomId ? Number(roomId) : null,
      });
      conversation = await Conversation.findByPk(conversation.id, {
        include: CONV_INCLUDE,
      });
    } else if (roomId && (!conversation.roomId || conversation.roomId !== Number(roomId))) {
      await conversation.update({ roomId: Number(roomId) });
      conversation = await Conversation.findByPk(conversation.id, {
        include: CONV_INCLUDE,
      });
    }

    res.json({
      ...conversation.toJSON(),
      participants: buildParticipants(conversation),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const conversation = await Conversation.findByPk(req.params.id);
    if (!conversation) return res.status(404).json({ message: "Không tìm thấy cuộc trò chuyện" });
    if (conversation.user1Id !== req.user.id && conversation.user2Id !== req.user.id) {
      return res.status(403).json({ message: "Bạn không có quyền xem cuộc trò chuyện này" });
    }
    const messages = await Message.findAll({
      where: { conversation_id: req.params.id },
      include: [{ model: User, as: "sender", attributes: ["id", "name", "role"] }],
      order: [["created_at", "ASC"]],
    });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { content } = req.body;
    const myId = req.user.id; 
    
    if (!content?.trim()) return res.status(400).json({ message: "Nội dung không được trống" });

    const conversation = await Conversation.findByPk(req.params.id);
    if (!conversation) return res.status(404).json({ message: "Không tìm thấy cuộc trò chuyện" });
    if (conversation.user1Id !== myId && conversation.user2Id !== myId) {
      return res.status(403).json({ message: "Bạn không có quyền gửi tin nhắn vào cuộc trò chuyện này" });
    }

    const message = await Message.create({
      conversation_id: req.params.id,
      sender_id: myId,
      content: content.trim(),
    });

    await Conversation.update(
      { lastMessage: content.trim(), lastMessageAt: new Date() },
      { where: { id: req.params.id } }
    );

    const populated = await Message.findByPk(message.id, {
      include: [{ model: User, as: "sender", attributes: ["id", "name", "role"] }],
    });

    const io = req.app.get("io");
    const payload = { ...populated.toJSON(), conversationId: req.params.id };

    const receiverId = String(conversation.user1Id) === String(myId)
      ? conversation.user2Id
      : conversation.user1Id;

    io.to(`user_${receiverId}`).emit("new_message", payload);

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.readConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findByPk(req.params.id);
    if (!conversation) return res.status(404).json({ message: "Không tìm thấy cuộc trò chuyện" });
    if (conversation.user1Id !== req.user.id && conversation.user2Id !== req.user.id) {
      return res.status(403).json({ message: "Không có quyền truy cập" });
    }
    await Message.update(
      { read: true },
      { where: { conversation_id: req.params.id, sender_id: { [Op.ne]: req.user.id }, read: false } }
    );
    res.json({ message: "OK" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
