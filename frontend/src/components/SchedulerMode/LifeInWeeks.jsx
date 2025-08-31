import React, { useState } from "react";
import Card, { CardContent } from "./card";
import Button from "./button";

const LifeInWeeks = () => {
  const [age, setAge] = useState("");
  const [result, setResult] = useState(null);

  const lifeInWeeks = (currentAge) => {
    const yearsRemaining = 90 - currentAge;
    return {
      days: yearsRemaining * 365,
      weeks: yearsRemaining * 52,
      months: yearsRemaining * 12,
    };
  };

  const handleCalculate = () => {
    if (!age || isNaN(age) || age <= 0 || age >= 90) {
      alert("⚠️ Please enter a valid age (1-89).");
      return;
    }
    setResult(lifeInWeeks(Number(age)));
  };

  return (
    <Card className="p-4">
      <CardContent>
        <h2 className="text-xl font-bold mb-3">🕰️ See how many days, weeks, and months remain to achieve your goals</h2>
        <h6>if you enter your age you can calculate your remaining time from your life</h6>
        <div className="flex items-center gap-2 mb-3">
          <input
            type="number"
            placeholder="Enter your age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="border p-2 rounded-md w-full"
          />
          <Button onClick={handleCalculate}>Calculate</Button>
        </div>

        {result && (
          <div className="mt-3 text-gray-700 flex gap-4 justify-between">
            <div>{result.days} days</div>
            <div>{result.weeks} weeks</div>
            <div>{result.months} months</div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LifeInWeeks;
