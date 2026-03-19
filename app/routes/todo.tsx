import { Form, useNavigation } from "react-router";
import type { Route } from "./+types/home";
import { useLoaderData } from "react-router";
import { Suspense, useEffect, useState } from "react";
import { Await } from "react-router";
import { db } from "~/lib/db.server";
import { chatEmitter } from "~/lib/event-emitter.server";
import type { Message } from "@prisma/client";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export async function loader() {
  const messages = new Promise(async (resolve) => {
    await new Promise((resolve) => {
      setTimeout(resolve, 2000);
    });

    resolve(
      db.message.findMany({
        where: {
          roomId: "1",
        },
      }),
    );
  });

  return {
    messages,
  };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const content = formData.get("content") as string;
  const author = formData.get("author") as string;

  const newMessage = await db.message.create({
    data: {
      content,
      author,
      roomId: "1",
    },
  });

  chatEmitter.emit("message", newMessage);
}

export default function Todo() {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";
  const loaderData = useLoaderData<typeof loader>();

  useEffect(() => {
    const eventSource = new EventSource("/sse/chat");

    eventSource.onmessage = (event) => {
      const newMessage = JSON.parse(event.data);
      setMessages((prevMessages) => [...prevMessages, newMessage]);
    };

    return () => eventSource.close();
  }, []);

  const [messages, setMessages] = useState<Message[]>([]);

  return (
    <>
      <Suspense fallback={"loading"}>
        <Await
          resolve={loaderData.messages}
          children={(resolvedMessages) => {
            return (
              <ul>
                {(resolvedMessages as unknown as Message[]).map((message) => (
                  <li key={message.id}>
                    <strong>{message.author}</strong>: {message.content}
                  </li>
                ))}
                {messages.map((message) => (
                  <li key={message.id}>
                    <strong>{message.author}</strong>: {message.content}
                  </li>
                ))}
              </ul>
            );
          }}
        />
      </Suspense>

      <Form method="POST">
        <input type="text" name="author" placeholder="Enter name" />
        <input type="text" name="content" placeholder="Write a message..." />
        <button type="submit">Send</button>
      </Form>
    </>
  );
}

export function shouldRevalidate() {
  return false;
}
