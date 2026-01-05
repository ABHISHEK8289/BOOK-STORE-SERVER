// import express
const express = require('express')
const userController = require('../controller/userController')
const bookController = require('../controller/bookController')
const jwtMiddleware = require('../middlewares/jwtMiddleware')
const multerMiddleware = require('../middlewares/multerMiddleware')
const adminMiddleware   = require('../middlewares/adminMiddleware')


// create router object
const router = new express.Router()

//  define path for client api request
// register
router.post('/register',userController.registerController)
// login
router.post('/login',userController.loginController)
// google login
router.post('/google/sign-in',userController.googleLoginController)
//get home books
router.get('/books/home',bookController.getHomePageBookController)


// --------------------authorised user---------------------------
// add book request body content is form data

router.post('/user/book/add',jwtMiddleware,multerMiddleware.array('uploadImages',3),bookController.addBookController)
//get all books pages
router.get('/books/all',jwtMiddleware,bookController.getUserPageBookController)
//get all user upload books pages
router.get('/user-books/all',jwtMiddleware,bookController.getUserUploadBookProfilePageController)
//get all book purchase
router.get('/user-buy/all',jwtMiddleware,bookController.getUserBoughtBookProfilePageController)
//get single book pages
router.get('/books/:id/view',jwtMiddleware,bookController.viewBookController)
//user edit - request body content is formdata
router.put('/user/:id/edit',jwtMiddleware,multerMiddleware.single('picture'),userController.updateUserProfileController)
//delete book - 
router.delete('/book/:id',jwtMiddleware,bookController.deleteBookController)
//make payment -
router.put('/books/:id/buy',jwtMiddleware,bookController.bookPyamentController)

//...................autherised Amin..................................

//get all books -
router.get('/admin-books/all',adminMiddleware,bookController.getAllBooksContoller)

// get all users by admin
router.get('/users/all',adminMiddleware,userController.getAllUsersContoller)

//get all books -
router.put('/books/:id/update',adminMiddleware,bookController.updateBookStatusController)





module.exports = router