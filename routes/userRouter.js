const express = require("express");
const userRouter = express.Router();
const userController = require("../controllers/usercontroller");

userRouter.get("/", userController.getIndex);
userRouter.get("/veggies", userController.getveggies);
userRouter.get("/favourites", userController.getFavouriteList);
userRouter.post("/favourites", userController.postAddToFavourite);
userRouter.post(
  "/favourites/delete/:veggieId",
  userController.postRemoveFromFavourite,
);
userRouter.get("/veggies/:veggieId", userController.getveggieDetails);
userRouter.get("/bookings", userController.getBookingsList);
userRouter.post(
  "/bookings/delete/:bookingId",
  userController.postRemoveFromBookings,
);
userRouter.get("/book/:veggieId", userController.getCustomerDetails);
userRouter.post("/book", userController.postCustomerDetails);
userRouter.get("/customer-care", userController.getCustomerCare);

module.exports = userRouter;
