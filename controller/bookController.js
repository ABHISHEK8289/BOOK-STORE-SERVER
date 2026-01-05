const books = require('../models/bookModel')
const stripe = require('stripe')(process.env.STRIPESECRET);


// add books
exports.addBookController = async (req,res)=>{
    console.log("Inside controller");
    // get book details from req body, uploads file from request file & seller mail from req payload
    const {title,author,pages,price,discountPrice,imageURL,abstract,language,publisher,isbn,category} = req.body
    const uploadImages = req.files.map(item=>item.filename)
    const sellerMail = req.payload
    console.log(title,author,pages,price,discountPrice,imageURL,abstract,language,publisher,isbn,category,uploadImages,sellerMail);

    
    try{
        //  check book already exist
        const existingBook = await books.findOne({title,sellerMail})
        if(existingBook){
            res.status(401).json("uploaded book is already exist...Request failed")
        }else{
            const newBook = await books.create({
                title,author,pages,price,discountPrice,imageURL,abstract,language,publisher,isbn,category,uploadImages,sellerMail
            })
            res.status(200).json(newBook)
        }
    }catch(error){
        console.log(error);
        res.status(500).json(error)
    }
}

//get home books

exports.getHomePageBookController = async (req,res)=>{
    console.log("insside getHomePageBookController");
    try{
//get newly added books from db
        const homeBooks = await books.find().sort({_id:-1}).limit(4)
        res.status(200).json(homeBooks)
    }catch(error){
        console.log(error);
        res.status(500).json(error)
        
    }   
}

//get all books - user
exports.getUserPageBookController = async (req,res)=>{
    console.log("insside getUserPageBookController");
    //
    const searchKey = req.query.search
    console.log(searchKey);
    
    //get login user mail from token
    const loginUserMail = req.payload
    try{
            //get newly added books from db expected luoggedin user
        const allBooks = await books.find({sellerMail:{$ne:loginUserMail},title:{$regex:searchKey, $options:'i'}})
        res.status(200).json(allBooks)
    }catch(error){
        console.log(error);
        res.status(500).json(error)
        
    }   
}

//get all user uploaded books
exports.getUserUploadBookProfilePageController = async (req,res)=>{
    console.log("insside getUserUploadBookProfilePageController");
    //get login user mail from token
    const loginUserMail = req.payload
    try{
//get newly added books from db expected luoggedin user
        const allUserBooks = await books.find({sellerMail:{$ne:loginUserMail}})
        res.status(200).json(allUserBooks)
    }catch(error){
        console.log(error);
        res.status(500).json(error)
        
    }   
}

//get all user bought book
exports.getUserBoughtBookProfilePageController = async (req,res)=>{
    console.log("insside getUserBoughtBookProfilePageController");
    //get login user mail from token
    const loginUserMail = req.payload
    try{
//get newly added books from db expected luoggedin user
        const allUserPurchaseBooks = await books.find({buyerMail:loginUserMail})
        res.status(200).json(allUserPurchaseBooks)
    }catch(error){
        console.log(error);
        res.status(500).json(error)
        
    }   
}

//view a book
 exports.viewBookController = async (req,res)=>{
    console.log("inside viewBookController");
    //get id from req
    const {id} = req.params
    //get book details of given id from db
    try{
        const bookDetails = await books.findById({_id:id})
        res.status(200).json(bookDetails)
    }catch(error){
        console.log(error);
        res.status(500).json(error)
        
    }
    
 }

 //get all books - admin : login user
 exports.getAllBooksContoller = async (req,res)=>{
    console.log("inside getAllBooksContoller");
    //
    try{
            //get all books from db
        const allBooks = await books.find()
        res.status(200).json(allBooks)
    }catch(error){
        console.log(error);
        res.status(500).json(error)
        
    }   
}

//update book status - admin :login users

 exports.updateBookStatusController = async (req,res)=>{
    console.log("inside updateBookStatusController");
    //get _id of Book
    const {id} = req.params
    
    try{
        //get book details from db
        const bookDetails = await books.findById({_id:id})
       bookDetails.status = "approved"
       //save changes to mongodb
       await bookDetails.save()
       res.status(200).json(bookDetails)
    }catch(error){
        console.log(error);
        res.status(500).json(error)
        
    }
    
 }

 //delete user books
 exports.deleteBookController = async (req,res)=>{
    console.log("inside deleteBookController");
    //get _id of Book
    const {id} = req.params
    try{
        //get book details from db
        const bookDetails = await books.findByIdAndDelete({_id:id})
       res.status(200).json(bookDetails)
    }catch(error){
        console.log(error);
        res.status(500).json(error)
        
    }
    
 }

 //payment -
exports.bookPyamentController = async (req, res) => {
  console.log("inside bookPyamentController");

  const email = req.payload;
  const { id } = req.params;

  try {
    const bookDetails = await books.findById(id);
    if (!bookDetails) {
      return res.status(404).json("Book not found");
    }

    const { title, discountPrice, imageURL } = bookDetails;

    const line_items = [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: title,
            images: [imageURL], // ✅ FIX
            metadata: {
              bookId: id,
              buyerMail: email
            }
          },
          unit_amount: Math.round(discountPrice * 100)
        },
        quantity: 1
      }
    ];

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items,
      success_url: 'http://localhost:5173/user/payment-success',
      cancel_url: 'http://localhost:5173/user/payment-error'
    });

    // ⚠️ temporary (should be webhook later)
    bookDetails.status = "sold";
    bookDetails.buyerMail = email;
    await bookDetails.save();

    res.status(200).json({ checkoutURL: session.url });

  } catch (error) {
    console.error("Stripe error:", error);
    res.status(500).json(error.message);
  }
};

