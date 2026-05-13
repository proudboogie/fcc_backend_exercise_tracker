const express = require('express')
const app = express()
const cors = require('cors')
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
require('dotenv').config()

app.use(bodyParser.urlencoded({extended:false}));
app.use(cors())
app.use(express.static('public'))
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});

var users = [];

// 2.3. POST to /api/users and return JSON
app.route('/api/users').post(function(req,res){
  users.push({username:req.body.username, _id:users.length})

  res.json({'username': users[users.length-1].username, '_id':users[users.length-1]._id})
})
// 4.5.6. GET request to get a list of all users, in array
.get(function(req,res){
  res.json(users)
})


const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
