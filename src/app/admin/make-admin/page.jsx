"use client";

import React, { useState } from "react";
import { useMakeAdmin,isAdminEmailAlreadyUsed,
  isNotAllowedToCreateAdmin,
  getMakeAdminError, } from "@/app/api/hooks/user/useMakeAdmin";

const MakeAdminPage = () => {
  // Step 2: Form state, one value per input
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  // Step 3: Get the mutation from the hook
  const {
    mutate: makeAdmin,
    isPending,
    isError,
    isSuccess,
    error,
    reset: resetMutation,
  } = useMakeAdmin();

  // Step 4: Clear the old success/error message when the user starts typing again
  const handleInputChange = (setter) => (event) => {
    if (isError || isSuccess) resetMutation();
    setter(event.target.value);
  };

  // Step 5: Submit the form and clear the inputs on success
  const handleSubmit = (event) => {
    event.preventDefault();

    makeAdmin(
      {
        name: adminName.trim(),
        email: adminEmail.trim(),
        password: adminPassword,
      },
      {
        onSuccess: () => {
          setAdminName("");
          setAdminEmail("");
          setAdminPassword("");
        },
      }
    );
  };

  // Step 6: Pick the error message to show
  const getErrorMessage = () => {
    if (isAdminEmailAlreadyUsed(error)) {
      return "A user with this email already exists.";
    }
    if (isNotAllowedToCreateAdmin(error)) {
      return "You are not allowed to create admins. Please log in as an admin.";
    }
    return getMakeAdminError(error);
  };

  const inputClassName =
    "w-full rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-black focus:ring-1 focus:ring-black";

  return (
    <div className="mx-auto w-full max-w-md p-6">
      <h1 className="mb-1 text-2xl font-semibold">Make Admin</h1>
      <p className="mb-6 text-sm text-gray-500">
        Create a new admin account. Only admins can do this.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name */}
        <div>
          <label htmlFor="adminName" className="mb-1 block text-sm font-medium">
            Name
          </label>
          <input
            id="adminName"
            type="text"
            required
            value={adminName}
            onChange={handleInputChange(setAdminName)}
            placeholder="Admin name"
            className={inputClassName}
          />
        </div>

        {/* Email */}
        <div>
          <label htmlFor="adminEmail" className="mb-1 block text-sm font-medium">
            Email
          </label>
          <input
            id="adminEmail"
            type="email"
            required
            value={adminEmail}
            onChange={handleInputChange(setAdminEmail)}
            placeholder="admin@example.com"
            className={inputClassName}
          />
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="adminPassword"
            className="mb-1 block text-sm font-medium"
          >
            Password
          </label>
          <input
            id="adminPassword"
            type="password"
            required
            minLength={6}
            value={adminPassword}
            onChange={handleInputChange(setAdminPassword)}
            placeholder="Minimum 6 characters"
            className={inputClassName}
          />
        </div>

        {/* Error message */}
        {isError && (
          <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
            {getErrorMessage()}
          </p>
        )}

        {/* Success message */}
        {isSuccess && (
          <p className="rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700">
            Admin created successfully!
          </p>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Creating admin..." : "Create Admin"}
        </button>
      </form>
    </div>
  );
};

export default MakeAdminPage;