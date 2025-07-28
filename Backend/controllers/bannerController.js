const { Banner } = require("../models");

const bannerController = {
  async getAll(req, res) {
    try {
      const banners = await Banner.findAll({ where: { is_active: 1 } });
      res.json(banners);
    } catch (error) {
      res.status(500).json({ message: "Lỗi lấy banner" });
    }
  }
};

module.exports = bannerController;