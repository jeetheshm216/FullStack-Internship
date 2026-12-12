import express from 'express';
const app=express();
app.get('/',(req,res)=>{
    res.json({message:"user service"})
})
app.listen(3001,()=>{
    console.log("running on port 3001")
});