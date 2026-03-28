import React, { useState } from "react";
import { Edit, Sparkles } from "lucide-react";
import { useAuth } from "@clerk/clerk-react";
import axios from "axios";
import toast from "react-hot-toast";
import Markdown from "react-markdown";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL || "http://localhost:3000";

const WriteArticle = () => {

  const articleLength = [
    { length: 800, text: "Short (300-500 words)" },
    { length: 1200, text: "Medium (500-800 words)" },
    { length: 1600, text: "Long (800-1200 words)" },
  ];

  const [selectedLength, setSelectedLength] = useState(articleLength[0]);
  const [input, setInput] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const {getToken} = useAuth();

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    try{
      setLoading(true);
      const prompt = `Write an article about ${input} in ${selectedLength.text}`
      const{data} = await axios.post("/api/ai/generate-article", {prompt, 
        length:selectedLength.length},{
        headers: {
          Authorization: `Bearer ${await getToken()}`}
        });

        if(data.success) {
          setContent(data.content);
        }else{
          toast.error(data.message); 
        }
    }catch(error) {
      toast.error(error.message);
    }
    setLoading(false);
  }

  return (
    <div className="h-full overflow-y-scroll p-6 flex flex-wrap gap-4 text-slate-700">

      {/* LEFT */}
      <form onSubmit={onSubmitHandler} className="w-full max-w-lg p-4 bg-white rounded-lg border">

        <div className="flex items-center gap-3">
          <Sparkles className="w-6 text-[#4A7AFF]" />
          <h1 className="text-xl font-semibold">Article Configuration</h1>
        </div>

        <p className="mt-6 text-sm font-medium">Article Topic</p>

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          type="text"
          className="w-full p-2 px-3 mt-2 border rounded-md"
          placeholder="The future of AI..."
          required
        />

        <p className="mt-4 text-sm font-medium">Article Length</p>

        <div className="mt-3 flex gap-3 flex-wrap">
          {articleLength.map((item, index) => (
            <span
              key={index}
              onClick={() => setSelectedLength(item)}
              className={`text-xs px-4 py-1 border rounded-full cursor-pointer ${
                selectedLength.text === item.text
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-500"
              }`}
            >
              {item.text}
            </span>
          ))}
        </div>

        <button disabled={loading} className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-[#226BFF] to-[#6E5ADF] text-white px-4 py-2 mt-6 rounded-lg cursor-pointer">
          {
            loading ? <span className="w-4 h-4 my-1 rounded-full border-2 border-t-transparent animate-spin"></span>
             : <Edit className="w-5" /> 
          }
         
          {loading ? "Generating..." : "Generate article"}
        </button>
      </form>

      {/* RIGHT */}
      <div className="w-full max-w-lg p-4 bg-white rounded-lg border min-h-96 max-h-[600px] overflow-y-auto">

        <h1 className="text-xl font-semibold mb-4">Generated article</h1>

        {!content ?(
          <div className="flex-1 flex justify-center items-center">
          <div className="text-sm flex flex-col items-center gap-5 text-gray-400">
            <Edit className="w-9 h-9" />
            <p>Enter a topic and click "Generate article" to get started</p>
          </div>
        </div>
        ) : (
          <div className="mt-3 h-full overflow-y-scroll text-sm text-slate-600" >
            <div className=".reset-tw">
              <Markdown>{content}</Markdown>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WriteArticle;