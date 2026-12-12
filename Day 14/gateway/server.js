import express from 'express'
import { createProxyMiddleware } from 'http-proxy-middleware';
const app=express();
app.use('/users',createProxyMiddleware({target:"http://localhost:3001",changeOrigin:true}));
app.use('/tasks',createProxyMiddleware({target:"http://localhose:3002",changeOrigin:true}));
app.get('/',(req,res)=>{
    res.json({message:"Hello"})
})
app.listen(3000,()=>{
    console.log("Running on server 3000");
})
