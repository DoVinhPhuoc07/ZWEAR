"use strict";
module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Banner', {
    banner_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    image_url: DataTypes.STRING,
    title: DataTypes.STRING,
    subtitle: DataTypes.STRING,
    description: DataTypes.TEXT,
    link: DataTypes.STRING,
    is_active: DataTypes.BOOLEAN
  }, {
    tableName: 'banner',
    timestamps: false
  });
};