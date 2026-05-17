"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Plus, Play, Users, Calendar, Clock, Edit, Trash2, BarChart3, BookOpen, Video, Live } from "lucide-react";
import { toast } from "react-toastify";
import Link from "next/link";
import useSWR from "swr";
import { CardSkeleton } from "@/components/ui/CardSkeleton";
import Image from "next/image";

export default function TrainingPartnerDashboard() {
   const [upcoming, setUpcoming] = useState([]);
   const [liveSessions, setLiveSessions] = useState([]);
   const [recordedVideos, setRecordedVideos] = useState([]);
   const [loading, setLoading] = useState(true);
   const [activeTab, setActiveTab] = useState("upcoming");

   const fetcher = async (url) => {
      const res = await fetch(url, {
         method: "GET",
      });

      const data = await res.json();
      if (!res.ok) {
         throw new Error("An error occurred.");
      }

      return data;
   };

   const {
      error: trainingsError,
      data: trainingsData,
      isLoading: trainingsLoading,
   } = useSWR("/api/proxy/vendor/training/list", fetcher);

   const {
      error: enrollmentError,
      data: enrollmentCount,
      isLoading: enrollmentLoading,
   } = useSWR(`/api/proxy/vendor/training/enrollments`, fetcher);

   // Check if training is ready to start or live
   const getTrainingButtonState = (training) => {
      const now = new Date();
      const scheduledTime = new Date(training.scheduled_at);
      const endTime = new Date(scheduledTime.getTime() + training.duration_minutes * 60000);

      if (training.enrolled_training_id) {
         // if (training.status === "LIVE" || (now >= scheduledTime && now < endTime)) {
         if (training.status === "LIVE") {
            return { text: "Join Session", state: "live", disabled: false };
         } else if (training.status === "COMPLETED" || now >= endTime) {
            return { text: "Completed", state: "completed", disabled: true };
         } else {
            return { text: "Enrolled", state: "enrolled", disabled: true };
         }
      } else {
         if (training.status === "COMPLETED" || now >= endTime) {
            return { text: "Ended", state: "ended", disabled: true };
         } else if (now >= scheduledTime) {
            return { text: "Too Late to Enroll", state: "late", disabled: true };
         } else {
            return { text: "Enroll", state: "available", disabled: false };
         }
      }
   };

   const handleEnrollment = (trainingId) => {
      fetch(`/api/proxy/vendor/training/${trainingId}/enroll`, {
         method: "POST",
      })
         .then((res) => res.json())
         .then((data) => {
            if (data.success) {
               toast.success("Enrolled in training successfully!");
               // Refresh the data to update button states
               window.location.reload();
            } else {
               toast.error("Failed to enroll in training.");
            }
         })
         .catch((error) => {
            console.error("Error enrolling in training:", error);
            toast.error("Failed to enroll in training.");
         });
   };

   const handleJoinSession = (trainingId) => {
      fetch(`/api/proxy/vendor/training/${trainingId}/join`, {
         method: "POST",
      })
         .then((res) => res.json())
         .then((data) => {
            if (data.success) {
               // Store Agora session data and redirect to live session page
               localStorage.setItem(
                  `agoraSession_${trainingId}`,
                  JSON.stringify({
                     token: data.data.agoraToken,
                     channelName: data.data.channelName,
                     appId: data.data.appId,
                     trainingId: trainingId,
                     isHost: false,
                     uid: data.data.uid,
                  }),
               );
               window.open(`/dashboard/training/live/${trainingId}`, "_blank");
            } else {
               toast.error(data.error || "Failed to join session");
            }
         })
         .catch((error) => {
            console.error("Error joining session:", error);
            toast.error("Failed to join session");
         });
   };

   const formatDate = (dateString) => {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
         month: "short",
         day: "numeric",
         hour: "2-digit",
         minute: "2-digit",
      });
   };

   const formatDuration = (seconds) => {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      if (hours > 0) {
         return `${hours}h ${minutes}m`;
      }
      return `${minutes}m`;
   };

   const getStatusColor = (status) => {
      switch (status) {
         case "scheduled":
            return "bg-blue-100 text-blue-800";
         case "live":
            return "bg-red-100 text-red-800";
         case "ended":
            return "bg-gray-100 text-gray-800";
         case "cancelled":
            return "bg-red-100 text-red-800";
         default:
            return "bg-gray-100 text-gray-800";
      }
   };

   return (
      <div className="space-y-6">
         {/* Header */}
         <div className="flex items-center justify-between">
            <div>
               <h1 className="text-2xl font-bold text-gray-900">My Enrollment</h1>
               <p className="text-gray-600">Manage your agricultural training sessions</p>
            </div>
         </div>

         {/* Stats Cards */}
         <div className="grid md:grid-cols-4 gap-6">
            {enrollmentLoading ? (
               <CardSkeleton />
            ) : enrollmentError ? (
               <Card className="text-red-500 text-sm h-32 flex items-center justify-center">
                  {enrollmentError.message}
               </Card>
            ) : (
               <Card>
                  <CardContent className="p-6">
                     <div className="flex items-center">
                        <div className="bg-blue-100 p-3 rounded-lg">
                           <BookOpen className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="ml-4">
                           <p className="text-sm text-gray-500">Enrolled</p>
                           <p className="text-2xl font-bold text-gray-900">{enrollmentCount?.total}</p>
                        </div>
                     </div>
                  </CardContent>
               </Card>
            )}
            <Card>
               <CardContent className="p-6">
                  <div className="flex items-center">
                     <div className="bg-green-100 p-3 rounded-lg">
                        <Users className="h-6 w-6 text-green-600" />
                     </div>
                     <div className="ml-4">
                        <p className="text-sm text-gray-500">Live</p>
                        <p className="text-2xl font-bold text-gray-900">0</p>
                     </div>
                  </div>
               </CardContent>
            </Card>
            <Card>
               <CardContent className="p-6">
                  <div className="flex items-center">
                     <div className="bg-red-100 p-3 rounded-lg">{/* <Live className="h-6 w-6 text-red-600" /> */}</div>
                     <div className="ml-4">
                        <p className="text-sm text-gray-500">Completed</p>
                        <p className="text-2xl font-bold text-gray-900">{liveSessions.length}</p>
                     </div>
                  </div>
               </CardContent>
            </Card>
         </div>

         {/* Tabs */}
         <div className="border-b border-gray-200">
            <nav className="flex space-x-8">
               <button
                  onClick={() => setActiveTab("upcoming")}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                     activeTab === "upcoming"
                        ? "border-green-600 text-green-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
               >
                  Upcoming
               </button>
               <button
                  onClick={() => setActiveTab("live")}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                     activeTab === "live"
                        ? "border-green-600 text-green-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
               >
                  Live Sessions
               </button>
               <button
                  onClick={() => setActiveTab("videos")}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                     activeTab === "videos"
                        ? "border-green-600 text-green-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
               >
                  Recorded Videos ({recordedVideos.length})
               </button>
            </nav>
         </div>

         {/* Tab Content */}
         {activeTab === "upcoming" && (
            <div className="space-y-4">
               {trainingsLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                     {[1, 2, 3, 4].map((i) => (
                        <CardSkeleton key={i} />
                     ))}
                  </div>
               ) : trainingsError ? (
                  <Card className="text-red-500 text-sm h-32 flex items-center justify-center">
                     {trainingsError.message}
                  </Card>
               ) : trainingsData?.total > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                     {trainingsData?.data?.map((training) => (
                        <Card key={training.id} className="hover:shadow-lg transition-shadow p-2">
                           <CardContent className="flex space-x-4">
                              <div>
                                 {training.thumbnail ? (
                                    <Image
                                       width={500}
                                       height={500}
                                       src={training.thumbnail}
                                       alt={training.title}
                                       className="w-10 h-10 object-cover rounded-lg"
                                    />
                                 ) : (
                                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                                       <Play className="h-6 w-6 text-gray-400" />
                                    </div>
                                 )}
                              </div>
                              <div>
                                 <h3 className="font-semibold text-lg text-gray-900 text-start">{training.title}</h3>
                                 <p className="text-gray-600 text-sm line-clamp-2">{training.description}</p>
                                 <p className="text-gray-500 text-sm">Duration: {training.duration_minutes} minutes</p>
                                 <p className="text-gray-500 text-sm">Time: {formatDate(training.scheduled_at)}</p>
                                 <div className="flex items-center justify-between">
                                    <div className="flex space-x-2">
                                       <p>
                                          By {training.trainer_fname} {training.trainer_lname}
                                       </p>
                                       <Badge
                                          className={
                                             training.computed_status === "LIVE"
                                                ? "bg-red-100 text-red-800"
                                                : training.computed_status === "COMPLETED"
                                                  ? "bg-gray-100 text-gray-800"
                                                  : "bg-blue-100 text-blue-800"
                                          }
                                       >
                                          {training.computed_status}
                                       </Badge>
                                    </div>
                                    <Button
                                       onClick={() => {
                                          const buttonState = getTrainingButtonState(training);
                                          if (buttonState.state === "available") {
                                             if (confirm("Are you sure you want to enroll in this training?")) {
                                                handleEnrollment(training.id);
                                             } else {
                                                toast.info("Enrollment cancelled");
                                             }
                                          } else if (buttonState.state === "live") {
                                             handleJoinSession(training.id);
                                          }
                                       }}
                                       disabled={getTrainingButtonState(training).disabled}
                                       className={`cursor-pointer p-1 rounded ${
                                          getTrainingButtonState(training).state === "live"
                                             ? "bg-red-500 hover:bg-red-600"
                                             : getTrainingButtonState(training).state === "available"
                                               ? "bg-green-500 hover:bg-green-600"
                                               : getTrainingButtonState(training).state === "enrolled"
                                                 ? "bg-blue-500"
                                                 : getTrainingButtonState(training).state === "completed"
                                                   ? "bg-gray-500"
                                                   : "bg-gray-400"
                                       } text-white`}
                                    >
                                       {getTrainingButtonState(training).text}
                                    </Button>
                                 </div>
                              </div>
                           </CardContent>
                        </Card>
                     ))}
                  </div>
               ) : (
                  <Card>
                     <CardContent className="p-12 text-center">
                        <Play className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No trainings yet</h3>
                        <p className="text-gray-500 mb-4">Create your first training program to get started.</p>
                        <Button>
                           <Plus className="h-4 w-4 mr-2" />
                           Create Training
                        </Button>
                     </CardContent>
                  </Card>
               )}
            </div>
         )}

         {activeTab === "live" && (
            <div className="space-y-4">
               {liveSessions.length > 0 ? (
                  <div className="space-y-4">
                     {liveSessions.map((session) => (
                        <Card key={session.id}>
                           <CardContent className="p-6">
                              <div className="flex items-center justify-between">
                                 <div className="flex-1">
                                    <div className="flex items-center space-x-3 mb-2">
                                       <h3 className="font-semibold text-lg text-gray-900">{session.title}</h3>
                                       <Badge className={getStatusColor(session.status)}>{session.status}</Badge>
                                    </div>
                                    <p className="text-gray-600 mb-2">{session.description}</p>
                                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                                       <div className="flex items-center">
                                          <Calendar className="h-4 w-4 mr-1" />
                                          {formatDate(session.scheduled_start)}
                                       </div>
                                       <div className="flex items-center">
                                          <Users className="h-4 w-4 mr-1" />
                                          {session.participant_count || 0} farmers
                                       </div>
                                       <div className="flex items-center">
                                          <Clock className="h-4 w-4 mr-1" />
                                          Max {session.max_participants}
                                       </div>
                                    </div>
                                 </div>
                                 <div className="flex space-x-2">
                                    {session.status === "scheduled" && (
                                       <Button size="sm">
                                          <Play className="h-4 w-4 mr-1" />
                                          Start
                                       </Button>
                                    )}
                                    {session.status === "live" && (
                                       <Button size="sm" variant="destructive">
                                          End Session
                                       </Button>
                                    )}
                                    <Button size="sm" variant="outline">
                                       <Edit className="h-4 w-4" />
                                    </Button>
                                 </div>
                              </div>
                           </CardContent>
                        </Card>
                     ))}
                  </div>
               ) : (
                  <Card>
                     <CardContent className="p-12 text-center">
                        <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No live sessions</h3>
                        <p className="text-gray-500 mb-4">Schedule your first live session to engage with students.</p>
                        <Link href="/dashboard/vendor/trainings/live/create">
                           <Button>
                              <Calendar className="h-4 w-4 mr-2" />
                              Create Live Session
                           </Button>
                        </Link>
                     </CardContent>
                  </Card>
               )}
            </div>
         )}

         {activeTab === "videos" && (
            <div className="space-y-4">
               {recordedVideos.length > 0 ? (
                  <div className="space-y-4">
                     {recordedVideos.map((video) => (
                        <Card key={video.id}>
                           <CardContent className="p-6">
                              <div className="flex items-center space-x-4">
                                 <div className="bg-gray-100 rounded-lg p-3">
                                    <Play className="h-6 w-6 text-gray-600" />
                                 </div>
                                 <div className="flex-1">
                                    <h3 className="font-semibold text-lg text-gray-900">{video.title}</h3>
                                    <p className="text-gray-600 mb-2">{video.description}</p>
                                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                                       <div className="flex items-center">
                                          <Clock className="h-4 w-4 mr-1" />
                                          {formatDuration(video.duration || 0)}
                                       </div>
                                       <div className="flex items-center">
                                          <Users className="h-4 w-4 mr-1" />
                                          {video.view_count || 0} farmer views
                                       </div>
                                       <span>{video.training_title}</span>
                                    </div>
                                 </div>
                                 <div className="flex space-x-2">
                                    <Button size="sm" variant="outline">
                                       <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button size="sm" variant="outline">
                                       <Trash2 className="h-4 w-4" />
                                    </Button>
                                 </div>
                              </div>
                           </CardContent>
                        </Card>
                     ))}
                  </div>
               ) : (
                  <Card>
                     <CardContent className="p-12 text-center">
                        <Play className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No recorded videos</h3>
                        <p className="text-gray-500 mb-4">
                           Upload your first video to create on-demand learning content.
                        </p>
                        <Link href="/dashboard/vendor/trainings/upload">
                           <Button>
                              <Play className="h-4 w-4 mr-2" />
                              Upload Video
                           </Button>
                        </Link>
                     </CardContent>
                  </Card>
               )}
            </div>
         )}
      </div>
   );
}
