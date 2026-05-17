"use client";
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Plus, Play, Users, Calendar, Clock, Edit, Trash2, BookOpen, Video } from "lucide-react";
import Link from "next/link";
import useSWR from "swr";
import { CardSkeleton } from "@/components/ui/CardSkeleton";
import Image from "next/image";
import { toast } from "react-toastify";

export function TrainingPartnerDashboard() {
   const [liveSessions, setLiveSessions] = useState([]);
   const [recordedVideos, setRecordedVideos] = useState([]);
   const [activeTab, setActiveTab] = useState("trainings");
   const [activeSession, setActiveSession] = useState(null);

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
   } = useSWR("/api/proxy/vendor/training/overview", fetcher);

   const formatDate = (dateString) => {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
         month: "short",
         day: "numeric",
         hour: "2-digit",
         minute: "2-digit",
      });
   };

   const formatDuration = (minutes) => {
      const hours = Math.floor(minutes / 60);
      const mins = Math.floor(50 % 60);
      if (hours > 0) {
         return `${hours}h ${mins}m`;
      }
      return `${mins}m`;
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

   const handleStartSession = async (trainingId) => {
      try {
         const response = await fetch(`/api/proxy/vendor/training/${trainingId}/start`, {
            method: "POST",
         });
         const data = await response.json();
         console.log("API Response:", data);

         if (data.success) {
            // Store Agora session data and open live session
            localStorage.setItem(
               `agoraSession_${trainingId}`,
               JSON.stringify({
                  token: data.data.agoraToken,
                  channelName: data.data.channelName,
                  appId: data.data.appId,
                  trainingId,
                  isHost: true,
                  uid: data.data.uid,
               }),
            );
            setActiveSession({
               trainingId,
               token: data.data.agoraToken,
               channelName: data.data.channelName,
               appId: data.data.appId,
               isHost: true,
            });
            window.open(`/dashboard/training/live/${trainingId}`, "_blank");
            toast.success("Training session started!");
         } else {
            toast.error(data.error || "Failed to start session");
         }
      } catch (error) {
         console.error("Error starting session:", error);
         toast.error("Failed to start session");
      }
   };

   const handleEndSession = async (trainingId) => {
      if (confirm("Are you sure you want to end this training session?")) {
         try {
            const response = await fetch(`/api/proxy/vendor/training/${trainingId}/end`, {
               method: "POST",
            });
            const data = await response.json();

            if (data.success) {
               toast.success("Training session ended!");
               setActiveSession(null);
               // Refresh data by revalidating SWR
               window.location.reload();
            } else {
               toast.error(data.error || "Failed to end session");
            }
         } catch (error) {
            console.error("Error ending session:", error);
            toast.error("Failed to end session");
         }
      }
   };

   return (
      <div className="space-y-6">
         {/* Header */}
         <div className="flex items-center justify-between">
            <div>
               <h1 className="text-2xl font-bold text-gray-900">Training Partner Dashboard</h1>
               <p className="text-gray-600">Manage your agricultural training programs for farmers</p>
            </div>
         </div>

         {/* Stats Cards */}
         <div className="grid md:grid-cols-4 gap-6">
            {trainingsLoading ? (
               <CardSkeleton />
            ) : trainingsError ? (
               <Card className="text-red-500 text-sm h-32 flex items-center justify-center">
                  {trainingsError.message}
               </Card>
            ) : (
               <Card>
                  <CardContent className="p-6">
                     <div className="flex items-center">
                        <div className="bg-blue-100 p-3 rounded-lg">
                           <BookOpen className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="ml-4">
                           <p className="text-sm text-gray-500">Total Trainings</p>
                           <p className="text-2xl font-bold text-gray-900">{trainingsData.total}</p>
                        </div>
                     </div>
                  </CardContent>
               </Card>
            )}

            {trainingsLoading ? (
               <CardSkeleton />
            ) : trainingsError ? (
               <Card className="text-red-500 text-sm h-32 flex items-center justify-center">
                  {trainingsError.message}
               </Card>
            ) : (
               <Card>
                  <CardContent className="p-6">
                     <div className="flex items-center">
                        <div className="bg-blue-100 p-3 rounded-lg">
                           <Users className="h-6 w-6 text-green-600" />
                        </div>
                        <div className="ml-4">
                           <p className="text-sm text-gray-500">Enrollment</p>
                           <p className="text-2xl font-bold text-gray-900">{trainingsData.total}</p>
                        </div>
                     </div>
                  </CardContent>
               </Card>
            )}

            <Card>
               <CardContent className="p-6">
                  <div className="flex items-center">
                     <div className="bg-red-100 p-3 rounded-lg">
                        <Play className="h-6 w-6 text-red-600" />
                     </div>
                     <div className="ml-4">
                        <p className="text-sm text-gray-500">Live Sessions</p>
                        <p className="text-2xl font-bold text-gray-900">{liveSessions.length}</p>
                     </div>
                  </div>
               </CardContent>
            </Card>
            <Card>
               <CardContent className="p-6">
                  <div className="flex items-center">
                     <div className="bg-purple-100 p-3 rounded-lg">
                        <Video className="h-6 w-6 text-purple-600" />
                     </div>
                     <div className="ml-4">
                        <p className="text-sm text-gray-500">Recorded Videos</p>
                        <p className="text-2xl font-bold text-gray-900">{recordedVideos.length}</p>
                     </div>
                  </div>
               </CardContent>
            </Card>
         </div>

         {/* Tabs */}
         <div className="border-b border-gray-200">
            <nav className="flex space-x-8">
               <button
                  onClick={() => setActiveTab("trainings")}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                     activeTab === "trainings"
                        ? "border-green-600 text-green-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
               >
                  Trainings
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
         {activeTab === "trainings" && (
            <div className="space-y-4">
               {trainingsLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                     {[1, 2, 3].map((i) => (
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
                        <Card key={training.id} className="hover:shadow-lg transition-shadow">
                           <div className="relative">
                              {training.thumbnail ? (
                                 <Image
                                    width={500}
                                    height={500}
                                    src={training.thumbnail}
                                    alt={training.title}
                                    className="w-full h-44 object-cover rounded-t-lg"
                                 />
                              ) : (
                                 <div className="w-full h-44 bg-gray-200 rounded-t-lg flex items-center justify-center">
                                    <Play className="h-12 w-12 text-gray-400" />
                                 </div>
                              )}
                           </div>
                           <CardContent className="p-4">
                              <div className="flex items-center justify-between mb-2">
                                 <div className="flex items-center text-sm text-gray-500">
                                    <Users className="h-4 w-4 mr-1" />
                                    {Number(training["enrolled_count"]) || 0}{" "}
                                    {Number(training["enrolled_count"]) === 1 ? "farmer" : "farmers"} out of{" "}
                                    {training.max_participants} enrolled
                                 </div>
                              </div>
                              <div className="flex items-center justify-between mb-2">
                                 <h3 className="font-semibold text-lg text-gray-900">{training.title}</h3>
                                 <Badge
                                    className={
                                       training.status === "LIVE"
                                          ? "bg-red-100 text-red-800"
                                          : training.status === "COMPLETED"
                                            ? "bg-gray-100 text-gray-800"
                                            : "bg-blue-100 text-blue-800"
                                    }
                                 >
                                    {training.status}
                                 </Badge>
                              </div>
                              <p className="text-gray-600 text-start text-sm mb-2 line-clamp-2">
                                 {training.description}
                              </p>
                              <p className="text-gray-600 text-start text-sm mb-4 line-clamp-2">
                                 Scheduled Date: {formatDate(training.scheduled_at)}
                              </p>
                              <p className="text-gray-600 text-start text-sm mb-4 line-clamp-2">
                                 Duration: {formatDuration(training.duration_minutes)}
                              </p>
                              <div className="flex items-center justify-between">
                                 <div className="flex space-x-2">
                                    <Button className="cursor-pointer rounded p-1 bg-blue-500 hover:bg-blue-600 text-white flex items-center">
                                       <Edit className="h-4 w-4 mr-1" />
                                       Edit
                                    </Button>
                                    <Button className="cursor-pointer rounded p-1 bg-red-500 hover:bg-red-600 text-white flex items-center">
                                       <Trash2 className="h-4 w-4" />
                                       Delete
                                    </Button>
                                 </div>
                                 {training.status === "UPCOMING" && (
                                    <Button
                                       onClick={() => handleStartSession(training.id)}
                                       className="cursor-pointer p-1 rounded bg-green-500 hover:bg-green-600 text-white"
                                    >
                                       Start Session
                                    </Button>
                                 )}
                                 {training.status === "LIVE" && (
                                    <Button
                                       onClick={() => handleEndSession(training.id)}
                                       className="cursor-pointer p-1 rounded bg-red-500 hover:bg-red-600 text-white"
                                    >
                                       End Session
                                    </Button>
                                 )}
                                 {training.status === "COMPLETED" && (
                                    <Button disabled className="cursor-pointer p-1 rounded bg-gray-400 text-white">
                                       Completed
                                    </Button>
                                 )}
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
