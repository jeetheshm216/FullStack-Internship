import {useEffect, useState} from "react";
import { ssrExportNameKey } from "vite/module-runner";

function Counter(){
    const[atte,setAtte]= useState({
        name:"Jeethesh",
        age:18
    });
    useEffect(()=>{
        console.log(atte.age);
        const timer=setInterval(()=>{
            console.log("Hello Jeethesh")
        },1000)

        return()=>{
            clearInterval(timer);
            console.log("Timer Stopped");
        }
    },[])
    function increament(){
        setAtte((e)=>({
            ...e,
            age:e.age+5
        }))
    }
    return(
        <>
        <h1>Name: {atte.name}</h1>
        <h1>Age: {atte.age}</h1>
        <button onClick={increament} style={{border:"solid"}}>Increament</button>
        </>
    )
}
export default Counter;