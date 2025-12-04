"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, Church, Users, Calendar, ArrowRight, ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"

interface StepProps {
  title: string
  description: string
  icon: React.ReactNode
  content: React.ReactNode
}

const steps: StepProps[] = [
  {
    title: "Church Information",
    description: "Tell us about your church",
    icon: <Church className="h-6 w-6" />,
    content: (
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="church-name">Church Name</Label>
          <Input id="church-name" placeholder="e.g. Grace Community Church" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pastor-name">Pastor Name</Label>
          <Input id="pastor-name" placeholder="Pastor John Smith" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="church-size">Church Size</Label>
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Select church size" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="small">Small (1-100 members)</SelectItem>
              <SelectItem value="medium">Medium (101-500 members)</SelectItem>
              <SelectItem value="large">Large (501-1000 members)</SelectItem>
              <SelectItem value="mega">Mega (1000+ members)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    )
  },
  {
    title: "Member Management",
    description: "Set up your member tracking preferences",
    icon: <Users className="h-6 w-6" />,
    content: (
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>What would you like to track?</Label>
          <div className="space-y-2">
            {[
              "Basic member information",
              "Household relationships", 
              "Spiritual journey milestones",
              "Ministry involvement",
              "Volunteer activities"
            ].map((item, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input type="checkbox" id={`track-${index}`} className="rounded" defaultChecked />
                <Label htmlFor={`track-${index}`} className="text-sm">{item}</Label>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  },
  {
    title: "Service Setup", 
    description: "Configure your service times and events",
    icon: <Calendar className="h-6 w-6" />,
    content: (
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="service-times">Primary Service Time</Label>
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Select service time" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sunday-morning">Sunday Morning</SelectItem>
              <SelectItem value="sunday-evening">Sunday Evening</SelectItem>
              <SelectItem value="saturday-evening">Saturday Evening</SelectItem>
              <SelectItem value="multiple">Multiple Services</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Regular Events</Label>
          <div className="space-y-2">
            {[
              "Sunday School",
              "Mid-week Bible Study", 
              "Youth Service",
              "Prayer Meeting",
              "Special Events"
            ].map((item, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input type="checkbox" id={`event-${index}`} className="rounded" />
                <Label htmlFor={`event-${index}`} className="text-sm">{item}</Label>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }
]

interface MultiStepFormProps {
  onComplete: () => void
  onClose: () => void
}

export function MultiStepForm({ onComplete, onClose }: MultiStepFormProps) {
  const [currentStep, setCurrentStep] = React.useState(0)
  const [completedSteps, setCompletedSteps] = React.useState<number[]>([])

  const progress = ((currentStep + 1) / steps.length) * 100

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCompletedSteps([...completedSteps, currentStep])
      setCurrentStep(currentStep + 1)
    } else {
      setCompletedSteps([...completedSteps, currentStep])
      onComplete()
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const isStepCompleted = (stepIndex: number) => completedSteps.includes(stepIndex)

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Welcome to KRE Platform!</CardTitle>
          <CardDescription>Let's get your church management system set up in just a few steps</CardDescription>
          
          {/* Progress Bar */}
          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Step {currentStep + 1} of {steps.length}</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="w-full" />
          </div>

          {/* Step Indicators */}
          <div className="flex justify-center space-x-4 mt-4">
            {steps.map((step, index) => (
              <div
                key={index}
                className={cn(
                  "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all",
                  index === currentStep
                    ? "border-blue-500 bg-blue-500 text-white"
                    : isStepCompleted(index)
                    ? "border-green-500 bg-green-500 text-white"
                    : "border-gray-300 bg-white text-gray-400"
                )}
              >
                {isStepCompleted(index) ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  step.icon
                )}
              </div>
            ))}
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Current Step Content */}
          <div className="min-h-[300px]">
            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold">{steps[currentStep].title}</h3>
              <p className="text-muted-foreground">{steps[currentStep].description}</p>
            </div>
            
            <div className="animate-slide-up">
              {steps[currentStep].content}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-6">
            <Button
              variant="outline"
              onClick={currentStep === 0 ? onClose : handlePrevious}
              className="flex items-center"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {currentStep === 0 ? "Cancel" : "Previous"}
            </Button>
            
            <Button
              onClick={handleNext}
              className="flex items-center bg-blue-600 hover:bg-blue-700"
            >
              {currentStep === steps.length - 1 ? "Complete Setup" : "Next"}
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

