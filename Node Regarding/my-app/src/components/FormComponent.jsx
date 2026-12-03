import {useNavigate} from "react-router"
function FormComponent() {
  const navigate=useNavigate();
  function handleLogin(){
    navigate("/attendance");
  }
  return (
    <>
    <h1>Student Login</h1>
    <button onclick={handleLogin}>Login</button>
    </>
  )
}

export default FormComponent;