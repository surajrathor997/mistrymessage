"use client"
 import {zodResolver } from "@hookform/resolvers/zod"
 import { Form, useForm } from "react-hook-form"
 import * as z from 'zod'
 import Link from "next/link"
import { use, useState } from "react"
import { useDebounceValue } from 'usehooks-ts'
// Update the import path below if 'use-toast' exists elsewhere in your project structure
// Update the import path below to the correct location of use-toast or create the file if it doesn't exist
// import { useToast } from "../../components/ui/use-toast"
import { useRouter } from "next/navigation"
import { signUpSchema } from "@/schemas/signUpSchema"
import { useEffect } from "react"
import { set } from "mongoose"
import axios,{AxiosError} from "axios"
import { ApiResponse } from "@/types/ApiResponse"
import { FormControl, FormField, FormItem, FormLabel,FormDescription, FormMessage } from "@/components/ui/form"
import {Input} from "@/components/ui/input"
import { Button } from "@/components/ui/button"
// import { useToast } from "sonner"
import { toast } from "sonner"

 
 
 function page() {
    const [username,setUsername] = useState('')
    const [usernameMessage,setUsernameMessage] = useState('')
    const [isCheckingUsername,setIsCheckingUsername] = useState(false)
    const [isSubmitting,setIsSubmitting] = useState(false)

    // Debounce the username input to avoid excessive API calls
    const [debouncedUsername] = useDebounceValue(username, 500)

     
    const router = useRouter()

    // zod implementation
    const form = useForm<z.infer<typeof signUpSchema>>({
        resolver: zodResolver(signUpSchema),
        defaultValues:{
            email:'',
            username:'',
            password:''
        }
    })

    useEffect(() => {
        const checkUsernameUnique = async () => {
            if(debouncedUsername){
                setIsCheckingUsername(true)
                setUsernameMessage('')
                try {
                   const response = await axios.get(`/api/check-username-unique?username=${debouncedUsername}`)
                   console.log(response.data)
                   setUsernameMessage(response.data.message)

                } catch (error) {
                    const err = error as AxiosError<ApiResponse>
                    setUsernameMessage(err.response?.data.message ?? 'There was an error. Please try again.')
                    
                }  finally{
                    setIsCheckingUsername(false)
                }
            }
        }
        checkUsernameUnique()

    }, [debouncedUsername])
    
    const onSubmit = async (data:z.infer<typeof signUpSchema>) => {
        console.log(data)

        setIsSubmitting(true)
        try {
            const response = await axios.post<ApiResponse>('/api/sign-up',data)
            console.log(response.data)
            toast({
                title:'Success',
                description:response.data.message,
            })
            router.replace(`/verify/${username}`)
            setIsSubmitting(false)

        } catch (error) {
            const err = error as AxiosError<ApiResponse>
            toast({
                title:'Sign Up Failed',
                description:err.response?.data.message ?? 'There was an error. Please try again.',
                variant:'destructive'
            })
            setIsSubmitting(false)

            
        }
    }



   return (
     <div className="flex justify-center items-center min-h-screen bg-gray-100 ">
        <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md">
            <div className="text-center">
                <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-6">Join mistry Message </h1>
                <p className="mb-4">Signup to start your anonymous adventure</p>
            </div>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField 
                    control={form.control}
                    name="username"
                    render={({field}) => (
                        <FormItem>
                            <FormLabel>Username</FormLabel>
                            <FormControl>
                                <Input placeholder="Enter your username" {...field}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                    field.onChange(e)
                                    setUsername(e.target.value)
                                    // setUsernameMessage('')
                                }}

                                />
                            </FormControl>
                            <FormDescription>
                                This is your public display name


                            </FormDescription>
                            <FormMessage />

                        </FormItem>
                    )}
                    />

                    <FormField 
                    control={form.control}
                    name="email"
                    render={({field}) => (
                        <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                                <Input placeholder="Enter your email" {...field}
                                type="email"
                                />
                            </FormControl>
                            <FormDescription>
                                This is your public display name


                            </FormDescription>
                            <FormMessage />

                        </FormItem>
                    )}
                    />

                    <FormField 
                    control={form.control}
                    name="password"
                    render={({field}) => (
                        <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                                <Input placeholder="Enter your password" {...field}
                                type="password"

                                />
                            </FormControl>
                            <FormDescription>
                                This is your public display name


                            </FormDescription>
                            <FormMessage />

                        </FormItem>
                    )}
                    />

                    <Button type="submit" className="" disabled={isSubmitting || isCheckingUsername || (usernameMessage !== 'Username is available')} >
                        {isSubmitting ? ('Submitting...') : ('Sign Up')}

                    </Button>


                </form>
            </Form>
            


        </div>
     </div>
   )
 }
 
 export default page
 
