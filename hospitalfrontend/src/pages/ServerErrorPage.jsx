import React from 'react';
import { Link } from 'react-router-dom';

const ServerErrorPage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 px-4 text-center">
      <h1 className="text-9xl font-bold text-gray-200">500</h1>
      <h2 className="text-3xl font-semibold text-gray-800 mt-4">Internal Server Error</h2>
      <p className="text-gray-500 mt-2 mb-8 max-w-md">
        Oops, something went wrong on our end. We are currently trying to fix the problem. Please try again later.
      </p>
      <Link 
        to="/"
        className="px-6 py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition-colors duration-200 shadow-md hover:shadow-lg"
      >
        Return to Homepage
      </Link>
    </div>
  );
};

export default ServerErrorPage;
