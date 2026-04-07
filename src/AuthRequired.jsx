import React from 'react';

const AuthRequired = ({ onLogin }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-white to-slate-50">
      <div className="max-w-md w-full p-8 bg-white rounded-lg shadow-lg border border-slate-100">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-6 rounded-full bg-slate-100">
            <svg className="w-8 h-8 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0-1.657 1.343-3 3-3s3 1.343 3 3v5H6v-5c0-1.657 1.343-3 3-3s3 1.343 3 3zm0 0V8a3 3 0 116 0v3M9 16v1a3 3 0 006 0v-1" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Login Required</h1>
          <p className="text-slate-600 mb-6">
            This app requires authentication, but it will now stay on localhost until you choose to continue.
          </p>
          <div className="p-4 bg-slate-50 rounded-md text-sm text-slate-600 mb-6">
            <p>You can keep developing locally and open the Base44 login only when needed.</p>
          </div>
          <button
            onClick={onLogin}
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors duration-200"
          >
            Continue To Base44 Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthRequired;
