const { DataTypes } = require("sequelize");
const sequelize = require("../config/db"); // Import DB connection

// Define Message model
const Message = sequelize.define("Message", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  mode: {
    type: DataTypes.ENUM("text-to-text", "voice-to-voice"),
    allowNull: false,
  },
  input: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  output: {
    type: DataTypes.TEXT,
    allowNull: false,
  }
}, {
  tableName: "messages",
  timestamps: true, // Adds createdAt & updatedAt
});

module.exports = Message;
