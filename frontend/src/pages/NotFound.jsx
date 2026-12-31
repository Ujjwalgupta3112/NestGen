import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiOutlineHome, HiOutlineArrowLeft } from "react-icons/hi";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="max-w-md w-full rounded-2xl bg-white p-8 shadow-sm border border-gray-100 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 text-2xl font-bold">
          404
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Page Not Found
        </h1>
        <p className="text-sm text-gray-600 mb-6">
          The page you are looking for doesn&apos;t exist, was removed, or the
          URL might have a typo.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <HiOutlineArrowLeft size={16} />
            Go Back
          </button>

          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-700"
          >
            <HiOutlineHome size={16} />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;