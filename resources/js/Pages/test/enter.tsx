import { useEffect, useRef } from "react"
import { io, Socket } from "socket.io-client"
import { Student } from "@/types/room"

export default function EnterTest() {
  const pinRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  return (
    <section className="flex flex-col justify-center items-center w-full min-h-screen bg-gray-950 text-white">
      <div className='w-auto h-[225px] flex flex-col justify-between items-center bg-white bg-opacity-30 backdrop-blur-md border border-white border-opacity-20 rounded-lg shadow-lg p-8'>
        <label htmlFor="pin">PIN</label>
        <input ref={pinRef} required id="pin" type="text" maxLength={10} className="border-black border text-black" />

        <label htmlFor="name">Full Name</label>
        <input ref={nameRef} value="" required id="name" type="text" maxLength={50} className="border-black border text-black" />

        <button className="bg-white w-full text-blue-500 rounded-xl">Enter Test</button>
      </div>
    </section>
  )
}
