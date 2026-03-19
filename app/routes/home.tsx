import { useNavigation } from "react-router";
import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

const todoList = [];

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();

  const todo = formData.get("todo") as string;

  await new Promise((resolve) => {
    setTimeout(resolve, 2000);
  });

  todoList.push(todo);
}

export default function Home() {
  const navigation = useNavigation();

  return (
    <>
      <form method="POST">
        <input name="todo" placeholder="todo" />
        <button disabled={navigation.state === "submitting"} type="submit">
          ekle
        </button>
      </form>
    </>
  );
}
