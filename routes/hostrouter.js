const express = require("express");
const hostRouter = express.Router();
const hostController = require("../controllers/hostcontroller");

hostRouter.get("/add-veggie", hostController.getAddveggie);
hostRouter.post("/add-veggie", hostController.postAddveggie);
hostRouter.get("/host-veggie-list", hostController.getHostveggies);
hostRouter.get("/edit-veggie/:veggieId", hostController.getEditveggie);
hostRouter.post("/edit-veggie", hostController.postEditveggie);
hostRouter.post("/delete-veggie/:veggieId", hostController.postDeleteveggie);
hostRouter.get("/customer-orders", hostController.getCustomerOrders);

module.exports = hostRouter;
