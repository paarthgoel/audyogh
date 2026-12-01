"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useAuthContext } from "@/context/AuthContext";
import toast from "react-hot-toast";
import { useRouter, useSearchParams } from "next/navigation";
import { ROUTES } from "@/utils/navigation";
import { isAuthenticated } from "@/utils/auth";
import Loader from "@/components/atoms/Loader";
import { useResellPropertyContext } from "@/context/ResellPropertyContext";
import Cookies from "js-cookie";

type FormState = {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  password: string;
  role: string;
};

const SignupPage = () => {
  //HOOK'S CONFIG 
  const { addResellProperty } = useResellPropertyContext();
  const [resellPropertyDetail, setResellPropertyDetail] = useState();
  const searchParams = useSearchParams();

  useEffect(() => {
    const dataString = searchParams.get("data");

    // Ensure it's not null before parsing
    let formData: any = null;

    if (dataString) {
      try {
        formData = JSON.parse(decodeURIComponent(dataString)); // Decode and parse JSON
        console.log('formdata>>>>>', formData)
        setResellPropertyDetail(formData)
      } catch (error) {
        console.error("Error parsing JSON:", error);
      }
    }
  }, [])
  console.log('resellPropertyDetail', resellPropertyDetail)




  const { registerUser, loading } = useAuthContext();
  const [formState, setFormState] = useState<FormState>({
    firstName: "",
    lastName: "",
    phoneNumber: "",
    email: "",
    password: "",
    role: "agent",
  });
  const router = useRouter();
  const [ready, setReady] = useState(false);



  const [errors, setErrors] = useState<Partial<FormState>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormState({ ...formState, [name]: value });
    if (errors[name as keyof FormState]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<FormState> = {};
    if (!formState.firstName) newErrors.firstName = "First name is required";
    if (!formState.lastName) newErrors.lastName = "Last name is required";
    if (!formState.phoneNumber) newErrors.phoneNumber = "phoneNumber number is required";
    else if (!/^\d{10}$/.test(formState.phoneNumber))
      newErrors.phoneNumber = "phoneNumber number must be 10 digits";
    if (!formState.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formState.email))
      newErrors.email = "Email format is invalid";
    if (!formState.password)
      newErrors.password = "Password is required";
    else if (formState.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("Form submitted:", formState);
    if (validateForm()) {
      try {
        const userData = {
          ...formState,
        };
        const data = await registerUser(userData);
        if (data?.success) {
          console.log('data>>>>>>>', data)
          toast.success("Account created successfully!");
          Cookies.set("token", data.token);
          Cookies.set("role", data.role);
          Cookies.set("id", data.id);
          router.push("/dashboard");
          if (resellPropertyDetail) {
            await addResellProperty(resellPropertyDetail, data.token)
          }
        }
        // Reset the form state
        setFormState({
          firstName: "",
          lastName: "",
          phoneNumber: "",
          email: "",
          password: "",
          role: "admin",
        });

      } catch (error) {
        toast.error("Failed to create account!");
      }
    }
  };




  useEffect(() => {
    if (isAuthenticated()) {
      router.replace("/dashboard");
    }
    else {
      setReady(true);
    }
  }, [])


  return (
    !ready ? <Loader /> :
      <div className="flex flex-col md:flex-row p-5 justify-between max-h-screen">
        {/* Left Side */}
        <div className="w-full h-full lg:px-10">
          <Image src="/logo.png" onClick={() => router.push('/')} className="cursor-pointer" height={48} width={118} alt="Logo" />
          <div className="h-full flex items-center justify-center mt-10">

            <div className="w-full">
              <h1 className="text-[32px] leading-[38.4px] font-medium text-center mb-4 cursor-pointer">
                Create an account
              </h1>
              <p className="text-[16px] leading-[17.92px] text-[#9B9EA6] mb-10   text-center">
                Already have an account?{" "}
                <span
                  className="text-[#022D42] cursor-pointer"
                  onClick={() => router.push("/login")}
                >
                  Sign in
                </span>
              </p>

              <form className="space-y-5" onSubmit={handleSubmit}>
                {/* First Name */}
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="w-full md:w-1/2">
                    <label className="block font-normal text-[14px] leading-[18px] mb-4">
                      First name
                    </label>
                    <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                      <Image src="/DefaultDP.webp" height={20} width={20} alt="Default DP" />
                      <input
                        type="text"
                        name="firstName"
                        value={formState.firstName}
                        onChange={handleInputChange}
                        placeholder="Enter first name"
                        className="border-none bg-transparent outline-none flex-grow"
                      />
                    </div>
                    {errors.firstName && (
                      <p className="text-red-500 text-sm">{errors.firstName}</p>
                    )}
                  </div>

                  {/* Last Name */}
                  <div className="w-full md:w-1/2">
                    <label className="block font-normal text-[14px] leading-[18px] mb-4">
                      Last name
                    </label>
                    <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                      <Image src="/DefaultDP.webp" height={20} width={20} alt="Default DP" />
                      <input
                        type="text"
                        name="lastName"
                        value={formState.lastName}
                        onChange={handleInputChange}
                        placeholder="Enter last name"
                        className="border-none bg-transparent outline-none flex-grow"
                      />
                    </div>
                    {errors.lastName && (
                      <p className="text-red-500 text-sm">{errors.lastName}</p>
                    )}
                  </div>
                </div>

                {/* phoneNumber */}
                <div>
                  <label className="block font-normal text-[14px] leading-[18px] mb-4">
                    phone number
                  </label>
                  <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                    <input
                      type="text"
                      name="phoneNumber"
                      value={formState.phoneNumber}
                      onChange={handleInputChange}
                      placeholder="Enter phone number"
                      className="border-none bg-transparent outline-none flex-grow"
                    />
                  </div>
                  {errors.phoneNumber && <p className="text-red-500 text-sm">{errors.phoneNumber}</p>}
                </div>

                {/* Email */}
                <div>
                  <label className="block font-normal text-[14px] leading-[18px] mb-4">
                    Email address
                  </label>
                  <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                    <input
                      type="email"
                      name="email"
                      value={formState.email}
                      onChange={handleInputChange}
                      placeholder="Enter email address"
                      className="border-none bg-transparent outline-none flex-grow"
                    />
                  </div>
                  {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
                </div>

                {/* Password */}
                <div className="mb-9">
                  <label className="block font-normal text-[14px] leading-[18px] mb-4">
                    Password
                  </label>
                  <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                    <input
                      type="password"
                      name="password"
                      value={formState.password}
                      onChange={handleInputChange}
                      placeholder="Enter password"
                      className="border-none bg-transparent outline-none flex-grow"
                    />
                  </div>
                  {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#074A6A] text-white p-4 rounded-70 cursor-pointer border font-normal text-[16px] leading-[17.92px] flex justify-center gap-2 mt-9"
                >
                  {loading ? "Creating account..." : "Create account"}
                  <Image
                    src="/Arrow-right.svg"
                    height={20}
                    width={20}
                    alt="Arrow Right Icon"
                    className="filter invert"
                  />
                </button>
              </form>
              <p className="text-[14px] leading-[15.68px] text-[#9B9EA6] font-normal mt-4 text-center max-w-[249px] mx-auto">
                By logging in, you agree to our{" "}
                <div onClick={() => router.push(ROUTES.TNC)}>

                  <span className="text-[#022D42] cursor-pointer whitespace-nowrap">
                    Terms & conditions &
                  </span>{" "}
                  <span className="text-[#022D42] cursor-pointer">Privacy policy</span>.
                </div>
              </p>
            </div>
          </div>

        </div>

        {/* Right Side */}
        <div className="hidden md:block relative min-w-[670px] h-[782px] p-5">
          <Image
            src="/signup.svg"
            alt="Signup Image"
            layout="fill"
            objectFit="cover"
            className="rounded-r-lg"
          />
        </div>
      </div>
  );
};

export default SignupPage;
