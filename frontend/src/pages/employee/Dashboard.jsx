import { useState } from "react";
import Header from "../../components/common/Header";

function Dashboard() {
  const [count, setCount] = useState(0);

  return (
    <>
      <Header title="Employee Dashboard" />

      <div className="p-8">
        <h2 className="text-3xl font-bold">
          Count: {count}
        </h2>

        <button
          className="mt-5 rounded bg-blue-600 px-4 py-2 text-white"
          onClick={() => setCount(count + 1)}
        >
          Increase
        </button>
      </div>
    </>
  );
}

export default Dashboard;