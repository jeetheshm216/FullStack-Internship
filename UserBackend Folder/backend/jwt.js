import jwt from "jsonwebtoken"
import {configDotenv} from "dotenv";
configDotenv();
const user={id:"12345",name:"Jeethesh",email:"jeethesh.m2025aids@sece.ac.in"};

async function jsw(){
    const token=jwt.sign(
    {
        id:user.id,
        email:user.email
    },
    process.env.JWT_SECRET,
    {
        expiresIn:'1h'
    })
    const decode=jwt.verify(token,process.env.JWT_SECRET);
    console.log(decode);
}