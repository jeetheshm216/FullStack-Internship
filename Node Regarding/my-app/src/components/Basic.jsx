import { useEffect, useState } from "react"
function Basic(){
    const[data,setData]=useState(null);
    useEffect(()=>{
        async function getApp(){
            try{
                const response=await fetch("https://jsonplaceholder.typicode.com/posts/1");
                const data=await response.json();
                console.log(data);
                setData(data);
            }
            catch(e){
                console.log("Failed to load the use data:",e);
            }
        }
        getApp();
    },[])
    return(
        <>
            <h1>Hi</h1>
            {data && (
                <>
                    <p>{data.title}</p>
                    <p>{data.id}</p>
                </>
            )}
        </>
    );
}

export default Basic;