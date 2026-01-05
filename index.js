
//import express , dotenv , cors
//load env files contents into process.env by defult

require('dotenv').config()
const express = require('express')
const cors = require('cors')
const router = require('./routes/routing')
require('./config/db')

//create server using expresss
const bookstoreServer = express()

//enable cors in express server
bookstoreServer.use(cors())

//add json parser to server 
bookstoreServer.use(express.json())
//use router in server
bookstoreServer.use(router)
//enable statics files
bookstoreServer.use('/uploads',express.static('./uploads'))
//create a port where server should listen in web
const PORT = 3000

//server listen in that port 
bookstoreServer.listen(PORT,()=>{
    console.log('Bookstore Server Started...... And Waiting for Clint Request');
    
})

//resolve http get request to http://localhost:3000/ using server
bookstoreServer.get('/',(req,res)=>{
    res.status(200).send(`<h1>Bookstore Server Started...... And Waiting for Clint Request</h1>`)
})

//Register 