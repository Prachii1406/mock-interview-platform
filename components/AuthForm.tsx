"use client"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"
import Image from "next/image"
import type { CSSProperties } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import {Card,CardDescription} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import FieldGroup from "./FieldGrp"
import { useRouter } from "next/navigation"
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth"
import { auth } from "@/firebase/client"
import { signIn, signUp } from "@/lib/actions/auth.action"


const authFormSchema=(type:FormType)=>{
  return z.object({
    name:type==='sign-up'? z.string().min(3)
    .regex(
      /^[a-zA-Z0-9_ ]+$/,
      "Username can only contain letters, numbers,spaces and underscores."
    ):z.string().optional(),
    email:z.string().email(),
    password:z.string().min(6,"Password must be atleast 6 characters."),
  })
}

const AuthForm = ({type}:{type:FormType}) => {
  const router = useRouter();
  const formSchema=authFormSchema(type);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email:"",
      password:"",
    },
  })
  async function onSubmit(values: z.infer<typeof formSchema>) {
    try{
      if(type==="sign-up"){
        const {name,email,password}=values;
        const userCredentials=await createUserWithEmailAndPassword(auth,email,password);
        const result=await signUp({
          uid:userCredentials.user.uid,
          name:name!,
          email,
          password,
        })
        if(!result?.success){
          toast.error(result?.message);
          return;
        }
        toast.success('Account created successfully. Please sign in to continue.')
        router.push('/sign-in')
      }else{
        const {email,password}=values;
        const userCredential=await signInWithEmailAndPassword(auth,email,password);
        const idToken=await userCredential.user.getIdToken();
        if(!idToken){
          toast.error('Sign in failed')
          return;
        }
        await signIn({
          email,idToken
        })
        toast.success('Signed in successfully.')
        router.push('/')
      }

    }catch(error){
        console.log(error);
        toast.error(`There was a error:${error}`)
      }
    }

const isSignIn=type==="sign-in";
  return (
    <Card className="card-border card-border lg:min-w-141.5">
      <div className="flex flex-col gap-6 card py-4 px-10">
        <div className="flex flex-row gap-2 justify-center">
          <Image src="/logo.svg" alt="logo" height={32} width={38}/>
          <h2>PrepNova</h2>
          </div>
        <CardDescription> Practice job interview with AI.</CardDescription>
        <form id="form-rhf-input" onSubmit={form.handleSubmit(onSubmit)} className="w-full spcae-y-6 mt-4 form">
          {!isSignIn && <FieldGroup control={form.control} name="name" label="Name" placeholder="Your Name"/>}
<FieldGroup control={form.control} name="email" label="Email" placeholder="Your Email Address" type="email"/>          

<FieldGroup control={form.control} name="password" label="Password" placeholder="Enter your password" type="password"/> 
       </form>
        <Button className="btn" type="submit" form="form-rhf-input">
  {isSignIn ? "Sign In" : "Create an Account"}
</Button>
      <p className="text-center">
        {isSignIn?"Don't have an account?":"Already have an account?"}
     
      <Link href={!isSignIn?'/sign-in':'/sign-up'} className="font-bold text-user-primary ml-1">
      {!isSignIn?"Sign In":"Sign Up"}
      </Link>
       </p>

        </div>
      </Card>
      )
    }
export default AuthForm