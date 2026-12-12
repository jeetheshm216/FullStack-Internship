import express from 'express';
const app=express();
app.get('/',(req,res)=>{
    res.send("task service")
});
app.listen(3002,()=>{
    console.log("running on server 3002")
})