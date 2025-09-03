import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <div className="max-w-4xl w-full text-center space-y-12">
        <h1 className="text-5xl font-bold text-blue-600">Polling App</h1>
        
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Create interactive polls, share them with QR codes, and watch results update in real-time.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
          <Link 
            href="/login" 
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-lg"
          >
            Sign In
          </Link>
          <Link 
            href="/signup" 
            className="px-6 py-3 bg-white border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium text-lg"
          >
            Create Account
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-semibold mb-3">Create Polls</h3>
            <p className="text-gray-600">Easily create custom polls with multiple options and settings.</p>
          </div>
          
          <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-semibold mb-3">Share Instantly</h3>
            <p className="text-gray-600">Generate QR codes to share your polls with anyone, anywhere.</p>
          </div>
          
          <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-semibold mb-3">Real-time Results</h3>
            <p className="text-gray-600">Watch votes come in live as participants make their choices.</p>
          </div>
        </div>
      </div>
      
      <footer className="mt-20 text-center text-gray-500">
        <p>© {new Date().getFullYear()} Polling App. All rights reserved.</p>
      </footer>
    </div>
  );
}
