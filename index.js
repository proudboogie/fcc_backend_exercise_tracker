require('dotenv').config()
const express = require('express')
const app = express()
const cors = require('cors')
const bodyParser = require('body-parser');
const mongoose = require('mongoose');

app.use(bodyParser.urlencoded({extended:false}));
app.use(cors())
app.use(express.static('public'))
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});

var users = [];
var exercises = [];

// Mongoose
mongoose.connect(process.env.MONGO_URI, {dbName: 'exercise_tracker'}).
then(() => console.log('Successfully connected to MongoDB!')).
catch(error => console.error(error));

// Schema and Models
const userSchema = new mongoose.Schema({
  username : String
});

const User = mongoose.model('User', userSchema);

const exerciseSchema = new mongoose.Schema({
  description : String,
  duration : Number,
  date : String,
  user_id : {
    type : mongoose.Schema.Types.ObjectId, ref: 'User'
  }
});

const Exercise = mongoose.model('Exercise', exerciseSchema);

// 2.3. POST to /api/users and return JSON
app.route('/api/users').post(async function(req,res){
  users.push({username:req.body.username, _id:users.length.toString()})

  const newUsername = req.body.username;
  let newUser = new User({username: newUsername});
  await newUser.save();

  res.json({'username': newUser.username, '_id':newUser._id.toString()})
})

// 4.5.6. GET request to get a list of all users
.get(function(req,res){
  res.json(users)
})

// 7.8. POST request to /api/users/:_id/exercises and response with exercise and user data
app.post('/api/users/:_id/exercises',function(req,res){
  let user = users.find(user => user._id == req.params._id);
  let duration = parseInt(req.body.duration);
  let date = new Date(req.body.date);
  if(date == 'Invalid Date') date = new Date();
  // Warrada username en exercises
  exercises.push({username: user.username, _id:req.params._id, description:req.body.description, duration:duration, date:date.toDateString()})

  res.json(exercises[exercises.length-1])
})

// 9...15. GET request to /api/users/:_id/logs
app.get('/api/users/:_id/logs',function(req,res){
  let user = users.find(user => user._id == req.params._id);
    
    let userExercises = exercises.filter(exercise => exercise._id == user._id);
    let count = userExercises.length;
    
    // "forEach doesn't return anything"
    userExercises.forEach(exercise => {
      delete exercise.username;
      delete exercise._id;
    });
  
    // 16. You can add from, to and limit parameters 
    let from = req.query.from;
    let to = req.query.to;
    let limit = req.query.limit;
    
    if(from){
      let fromDate = new Date(from); 

       userExercises = userExercises.filter( exercise => {
        let exerciseDate = new Date(exercise.date)
        if(exerciseDate > fromDate) return exercise      
      }) 
      
    }
    if(to) {
      let toDate = new Date(to);
      
       userExercises = userExercises.filter( exercise => {
        let exerciseDate = new Date(exercise.date) 
        if( exerciseDate < toDate ) return exercise       
      }) 
    }

    if(limit) userExercises.length = limit;

  res.json({username:user.username, count:count, _id:user._id, log: userExercises})
})

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
