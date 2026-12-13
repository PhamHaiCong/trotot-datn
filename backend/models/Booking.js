const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Booking = sequelize.define("Booking", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  date: { type: DataTypes.DATEONLY, allowNull: false },
  time: { type: DataTypes.STRING, defaultValue: "Ca Sáng (07:00 - 11:00)" },
  note: { type: DataTypes.TEXT, defaultValue: "" },
  status: {
    type: DataTypes.ENUM("pending", "confirmed", "cancelled"),
    defaultValue: "pending",
  },
}, { tableName: "bookings", underscored: true });

module.exports = Booking;
