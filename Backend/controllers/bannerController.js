const { Banner } = require("../models");

const bannerController = {
  async getAll(req, res) {
    try {
      const banners = await Banner.findAll({ where: { is_active: 1 } });
    //   console.log("Banner data from DB:", banners); 
      res.json(banners);
    } catch (error) {
    //   console.error("Lỗi lấy banner:", error);
      res.status(500).json({ message: "Lỗi lấy banner" });
    }
  }
};

module.exports = bannerController;