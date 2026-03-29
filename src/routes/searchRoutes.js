const express = require("express");
const { smartSearch } = require("../controllers/searchController");

const router = express.Router();

router.get("/", smartSearch);

module.exports = router;
