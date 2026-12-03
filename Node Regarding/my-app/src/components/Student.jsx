
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const studentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),

  email: z.string().email("Please enter a valid email"),

  age: z.coerce.number({error: "Age must be a number",}).min(1, "Age must be greater than 0"),

  password: z.string().min(8, "Password must be at least 8 characters"),
});

function Student() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(studentSchema),
  });

  const onSubmit = (data) => {
    console.log("Student Registered:", data);
    alert("Student registered successfully!");
    reset();
  };

  return (
    <>
    <h2>Student Registration</h2>
    <br/>
      <form onSubmit={handleSubmit(onSubmit)}>
          <label>Name : </label>
          <input type="text" placeholder="Enter your name" {...register("name")} style={{border:"solid"}}/>
          <p style={{ color: "red" }}>{errors.name?.message}
          </p>
          <label>Email : </label>
          <input type="email" placeholder="Enter your email"{...register("email")} style={{border:"solid"}}/>
          <p style={{ color: "red" }}> {errors.email?.message}
          </p>

          <label>Age : </label>
          <input type="number" placeholder="Enter your age"{...register("age")} style={{border:"solid"}}/>
          <p style={{ color: "red" }}>{errors.age?.message}
          </p>

          <label>Password : </label>
          <input type="password" placeholder="Enter your password"{...register("password")} style={{border:"solid"}}/>
          <p style={{ color: "red" }}>
            {errors.password?.message}
          </p>

        <button type="submit" style={{border:"solid",color:"white",backgroundColor:"green",padding:"5px"}}>Register Student</button>
        <button type="button" onClick={() => reset()} style={{marginLeft:"50px",border:"solid",color:"white",backgroundColor:"green",padding:"5px"}}>Reset</button>

      </form>
    </>
  );
}

export default Student;
