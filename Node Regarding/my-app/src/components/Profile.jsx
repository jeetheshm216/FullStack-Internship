import {useContext} from "react";
import UserContext from'./UserContext'
export default function Profile(){
    const value=useContext(UserContext);
    return(
        <>
        <h1>Hello {value[0]}</h1>
        <h1>My Age : {value[1]}</h1>
        </>
    );
}
