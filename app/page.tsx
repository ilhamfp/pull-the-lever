import Image from "next/image";

export default function Home() {
  return (
    <main className="phone flex flex-col justify-center gap-5">
      <Image src="/icon.svg" width={72} height={72} alt="" />
      <h1 className="font-serif text-7xl">Pull the Lever</h1>
      <p className="max-w-xs">Figure out your moral compass. Find your moral twin in this room.</p>
    </main>
  );
}
