import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { setAdminToken, useAuth } from "@/_core/hooks/useAuth";
import { Home } from "lucide-react";
import { FormEvent, useState } from "react";

export function AdminAccessForm() {
  const { refresh } = useAuth();
  const [token, setToken] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!token.trim()) {
      setError("Enter the owner access token.");
      return;
    }
    setAdminToken(token.trim());
    const result = await refresh();
    if (!result.data) {
      setError("That token was not accepted.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="p-8 text-center max-w-md w-full">
        <Home className="w-12 h-12 text-orange-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">Admin Access Required</h1>
        <p className="text-gray-600 mb-6">
          Enter the owner access token from App Secrets to view leads.
        </p>
        <form onSubmit={onSubmit} className="space-y-3 text-left">
          <Input
            type="password"
            autoComplete="current-password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Owner access token"
          />
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700 text-white">
            Open dashboard
          </Button>
        </form>
      </Card>
    </div>
  );
}
