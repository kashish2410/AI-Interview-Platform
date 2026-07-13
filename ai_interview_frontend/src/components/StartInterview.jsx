// import { useState } from "react";
// import "../assets/css/StartInterview.css"
// import { generateQuestionAPI, startInterviewAPI } from "../services/interview";


// const ALLOWEDFILE = ["application/pdf"];
// const MAX_FILE_SIZE = 5*1024*1024;
// const StartInterview = ({onClick}) => {

//     const [jobTitle,setJobTitle] = useState("");
//     const [jobDescription,setJobDescription] = useState("");
//     const [resume,setResume] = useState(null);
//     const [error,setError] = useState("");
//     const [loading,setLoading] = useState(false);

//     const handleFileUpload = (e) =>{
        
//         try{
//             const file = e.target.files[0];
        
//             if(!file)return;

//             if(!ALLOWEDFILE.includes(file.type)){
//                 setError("Only PDF allowed");
//                 return;
//             }

//             if(file.size > MAX_FILE_SIZE){
//                 setError("File size must be under 5mb");
//                 return;
//             }

//             setError("");
//             setResume(file);
//         }catch (error){
//             console.error("Error :",error );
//         }
//     }

//     const handleFormSubmit = async (e) => {
//         e.preventDefault();

//         if(!jobTitle || !jobDescription || !resume){
//             setError("All fields are required!!");
//             return;
//         }

//         setLoading(true);
//         setError("");

//         try{
//             const formData = new FormData();
//             formData.append("job_title",jobTitle);
//             formData.append("job_description",jobDescription);
//             formData.append("resume",resume);

//             //generate question endpoint
//             const response = await generateQuestionAPI(formData);

//             //start interview endpoint
//             const data = await startInterviewAPI(response.session_id);

//             onClick(data,response.session_id);
//         }catch (error){
//             console.error("Error :",error);
//         }finally{
//             setLoading(false);
//         }
//     }

//     return<>
//     <div className="start-interview-container">
//         <form className="start-interview-form" onSubmit={handleFormSubmit}>
//             <h1>AI Interview</h1>

//             { error && <p className="error-message">{error}</p>}
//             <div className="form-group">
//                 <label>Job Title</label>
//                 <input
//                     type="text"
//                     placeholder="Enter Job Title"
//                     required
//                     value={jobTitle}
//                     onChange={e => setJobTitle(e.target.value)}
//                 />    
//             </div>
//             <div className="form-group">
//                 <label>Job Description</label>
//                 <input
//                     type="text"
//                     placeholder="Enter Job Description"
//                     required
//                     value={jobDescription}
//                     onChange={e => setJobDescription(e.target.value)}
//                 />    
//             </div>
//             <div className="form-group">
//                 <label>Resume</label>
//                 <input
//                     type="file"
//                     accept=".pdf"
//                     required
//                     onChange={handleFileUpload}
//                 />    
//             </div>

//             <button type="submit" className="submit-btn" disabled={loading}>
//                 {loading ? "Generating Questions " : "Start Interview"}
//             </button>
//         </form>
//     </div>
//     </>
// }

// export default StartInterview;



// // const StartInterview = ({onClick}) => {

// //     return (
// //         <div className="screen start-screen">
// //             <div className="card start-card">
// //                 <span className="badge">AI Powered</span>
// //                 <h1 className="title">AI Interview Platform</h1>
// //                 <p className="subtitle">Practice with a live AI interviewer. Answer out loud, get instant feedback.</p>
// //                 <button className="btn btn-primary btn-lg" onClick={onClick}>Start Interview</button>
// //             </div>
// //         </div>
// //     );
// // }

// // export default StartInterview;

import { useState } from "react";
import "../assets/css/StartInterview.css"
import { generateQuestionAPI, startInterviewAPI } from "../services/interview";


const ALLOWEDFILE = ["application/pdf"];
const MAX_FILE_SIZE = 5*1024*1024;
const StartInterview = ({onClick}) => {

    const [jobTitle,setJobTitle] = useState("");
    const [jobDescription,setJobDescription] = useState("");
    const [resume,setResume] = useState(null);
    const [error,setError] = useState("");
    const [loading,setLoading] = useState(false);

    const handleFileUpload = (e) =>{
        
        try{
            const file = e.target.files[0];
        
            if(!file)return;

            if(!ALLOWEDFILE.includes(file.type)){
                setError("Only PDF allowed");
                return;
            }

            if(file.size > MAX_FILE_SIZE){
                setError("File size must be under 5mb");
                return;
            }

            setError("");
            setResume(file);
        }catch (error){
            console.error("Error :",error );
        }
    }

    const handleFormSubmit = async (e) => {
        e.preventDefault();

        if(!jobTitle || !jobDescription || !resume){
            setError("All fields are required!!");
            return;
        }

        setLoading(true);
        setError("");

        try{
            const formData = new FormData();
            formData.append("job_title",jobTitle);
            formData.append("job_description",jobDescription);
            formData.append("resume",resume);

            //generate question endpoint
            const response = await generateQuestionAPI(formData);

            //start interview endpoint
            const data = await startInterviewAPI(response.session_id);

            onClick(data,response.session_id);
        }catch (error){
            console.error("Error :",error);
        }finally{
            setLoading(false);
        }
    }

    return<>
    <div className="start-interview-container">
        <form className="start-interview-form" onSubmit={handleFormSubmit}>
            <h1>AI Interview</h1>

            { error && <p className="error-message">{error}</p>}
            <div className="form-group">
                <label>Job Title</label>
                <input
                    type="text"
                    placeholder="Enter Job Title"
                    required
                    value={jobTitle}
                    onChange={e => setJobTitle(e.target.value)}
                />    
            </div>
            <div className="form-group">
                <label>Job Description</label>
                <input
                    type="text"
                    placeholder="Enter Job Description"
                    required
                    value={jobDescription}
                    onChange={e => setJobDescription(e.target.value)}
                />    
            </div>
            <div className="form-group">
                <label>Resume</label>
                <input
                    type="file"
                    accept=".pdf"
                    required
                    onChange={handleFileUpload}
                />    
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? "Generating Questions " : "Start Interview"}
            </button>
        </form>
    </div>
    </>
}

export default StartInterview;



// const StartInterview = ({onClick}) => {

//     return (
//         <div className="screen start-screen">
//             <div className="card start-card">
//                 <span className="badge">AI Powered</span>
//                 <h1 className="title">AI Interview Platform</h1>
//                 <p className="subtitle">Practice with a live AI interviewer. Answer out loud, get instant feedback.</p>
//                 <button className="btn btn-primary btn-lg" onClick={onClick}>Start Interview</button>
//             </div>
//         </div>
//     );
// }

// export default StartInterview;