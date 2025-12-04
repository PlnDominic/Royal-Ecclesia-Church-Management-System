"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  Briefcase, 
  Users,
  Church,
  CheckCircle,
  AlertCircle
} from "lucide-react"
import { createClient } from "@/lib/supabase"
import { toast } from "@/hooks/use-toast"

interface RegistrationFormData {
  // Personal Information
  first_name: string
  last_name: string
  email: string
  phone: string
  date_of_birth: string
  gender: string
  marital_status: string
  
  // Address Information
  address: string
  city: string
  state: string
  zip: string
  country: string
  
  // Professional Information
  occupation: string
  employer: string
  work_phone: string
  
  // Emergency Contact
  emergency_contact_name: string
  emergency_contact_phone: string
  emergency_contact_relationship: string
  
  // Church Information
  previous_church: string
  how_did_you_hear: string
  baptism_status: string
  baptism_date: string
  membership_interest: string
  
  // Additional Information
  skills: string
  interests: string
  notes: string
  
  // Terms and Conditions
  agree_to_terms: boolean
  agree_to_communications: boolean
}

export default function MemberRegistrationPage() {
  const [formData, setFormData] = useState<RegistrationFormData>({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    gender: "",
    marital_status: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    country: "Ghana",
    occupation: "",
    employer: "",
    work_phone: "",
    emergency_contact_name: "",
    emergency_contact_phone: "",
    emergency_contact_relationship: "",
    previous_church: "",
    how_did_you_hear: "",
    baptism_status: "",
    baptism_date: "",
    membership_interest: "",
    skills: "",
    interests: "",
    notes: "",
    agree_to_terms: false,
    agree_to_communications: false
  })

  const [loading, setLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const supabase = createClient()

  const handleInputChange = (field: keyof RegistrationFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    if (!formData.first_name || !formData.last_name || !formData.email) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    if (!formData.agree_to_terms) {
      toast({
        title: "Terms Required",
        description: "Please agree to the terms and conditions",
        variant: "destructive",
      })
      return
    }

    try {
      setLoading(true)

      // Create user account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: `temp_${Date.now()}`, // Temporary password
        options: {
          data: {
            first_name: formData.first_name,
            last_name: formData.last_name,
            phone: formData.phone
          }
        }
      })

      if (authError) throw authError

      if (authData.user) {
        // Create member profile
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: authData.user.id,
            first_name: formData.first_name,
            last_name: formData.last_name,
            email: formData.email,
            phone: formData.phone,
            date_of_birth: formData.date_of_birth || null,
            gender: formData.gender || null,
            marital_status: formData.marital_status || null,
            address: formData.address || null,
            city: formData.city || null,
            state: formData.state || null,
            zip_code: formData.zip || null,
            country: formData.country,
            occupation: formData.occupation || null,
            employer: formData.employer || null,
            work_phone: formData.work_phone || null,
            emergency_contact: formData.emergency_contact_name || null,
            emergency_phone: formData.emergency_contact_phone || null,
            emergency_relationship: formData.emergency_contact_relationship || null,
            previous_church: formData.previous_church || null,
            how_did_you_hear: formData.how_did_you_hear || null,
            baptism_status: formData.baptism_status || null,
            baptism_date: formData.baptism_date || null,
            membership_interest: formData.membership_interest || null,
            skills: formData.skills || null,
            interests: formData.interests || null,
            notes: formData.notes || null,
            status: 'pending',
            member_type: 'prospect'
          })

        if (profileError) throw profileError

        // Create member record
        const { error: memberError } = await supabase
          .from('members')
          .insert({
            profile_id: authData.user.id,
            first_name: formData.first_name,
            last_name: formData.last_name,
            email: formData.email,
            phone: formData.phone,
            date_of_birth: formData.date_of_birth || null,
            gender: formData.gender || null,
            marital_status: formData.marital_status || null,
            address: formData.address || null,
            city: formData.city || null,
            state: formData.state || null,
            zip_code: formData.zip || null,
            country: formData.country,
            occupation: formData.occupation || null,
            employer: formData.employer || null,
            work_phone: formData.work_phone || null,
            emergency_contact: formData.emergency_contact_name || null,
            emergency_phone: formData.emergency_contact_phone || null,
            emergency_relationship: formData.emergency_contact_relationship || null,
            previous_church: formData.previous_church || null,
            how_did_you_hear: formData.how_did_you_hear || null,
            baptism_status: formData.baptism_status || null,
            baptism_date: formData.baptism_date || null,
            membership_interest: formData.membership_interest || null,
            skills: formData.skills ? formData.skills.split(',').map(s => s.trim()) : [],
            interests: formData.interests ? formData.interests.split(',').map(s => s.trim()) : [],
            notes: formData.notes || null,
            status: 'pending',
            member_type: 'prospect'
          })

        if (memberError) throw memberError

        setIsSubmitted(true)
        toast({
          title: "Registration Successful",
          description: "Your membership application has been submitted for review",
        })

      }
    } catch (error) {
      console.error('Error submitting registration:', error)
      toast({
        title: "Registration Failed",
        description: "Failed to submit your registration. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const nextStep = () => {
    if (currentStep < 5) setCurrentStep(currentStep + 1)
  }

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardContent className="p-8 text-center">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-2">Registration Successful!</h1>
              <p className="text-muted-foreground mb-6">
                Thank you for your interest in joining Kadosh Royal Ecclesia. 
                Your membership application has been submitted and is under review.
              </p>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>• You will receive an email confirmation shortly</p>
                <p>• Our team will review your application within 2-3 business days</p>
                <p>• You'll be contacted for any additional information needed</p>
                <p>• Once approved, you'll receive your member portal access</p>
              </div>
              <Button 
                onClick={() => window.location.href = '/'} 
                className="mt-6"
              >
                Return to Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Church className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Kadosh Royal Ecclesia</h1>
          </div>
          <h2 className="text-2xl font-semibold mb-2">Member Registration</h2>
          <p className="text-muted-foreground">
            Join our church family and become part of our community
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3, 4, 5].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                  ${currentStep >= step 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted text-muted-foreground'
                  }
                `}>
                  {step}
                </div>
                {step < 5 && (
                  <div className={`
                    w-16 h-1 mx-2
                    ${currentStep > step ? 'bg-primary' : 'bg-muted'}
                  `} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-muted-foreground">
            <span>Personal Info</span>
            <span>Address</span>
            <span>Professional</span>
            <span>Church Info</span>
            <span>Review</span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>
                {currentStep === 1 && "Personal Information"}
                {currentStep === 2 && "Address Information"}
                {currentStep === 3 && "Professional Information"}
                {currentStep === 4 && "Church Information"}
                {currentStep === 5 && "Review & Submit"}
              </CardTitle>
              <CardDescription>
                {currentStep === 1 && "Tell us about yourself"}
                {currentStep === 2 && "Where do you live?"}
                {currentStep === 3 && "Tell us about your work"}
                {currentStep === 4 && "Your church background"}
                {currentStep === 5 && "Review your information before submitting"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Step 1: Personal Information */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="first_name">First Name *</Label>
                      <Input
                        id="first_name"
                        value={formData.first_name}
                        onChange={(e) => handleInputChange('first_name', e.target.value)}
                        placeholder="Enter your first name"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="last_name">Last Name *</Label>
                      <Input
                        id="last_name"
                        value={formData.last_name}
                        onChange={(e) => handleInputChange('last_name', e.target.value)}
                        placeholder="Enter your last name"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          placeholder="Enter your email"
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          placeholder="Enter your phone number"
                          className="pl-10"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="date_of_birth">Date of Birth</Label>
                      <Input
                        id="date_of_birth"
                        type="date"
                        value={formData.date_of_birth}
                        onChange={(e) => handleInputChange('date_of_birth', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gender">Gender</Label>
                      <Select
                        value={formData.gender}
                        onValueChange={(value) => handleInputChange('gender', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="marital_status">Marital Status</Label>
                      <Select
                        value={formData.marital_status}
                        onValueChange={(value) => handleInputChange('marital_status', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="single">Single</SelectItem>
                          <SelectItem value="married">Married</SelectItem>
                          <SelectItem value="divorced">Divorced</SelectItem>
                          <SelectItem value="widowed">Widowed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Address Information */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="address">Street Address</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="address"
                        value={formData.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        placeholder="Enter your street address"
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        value={formData.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
                        placeholder="Enter your city"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State/Region</Label>
                      <Input
                        id="state"
                        value={formData.state}
                        onChange={(e) => handleInputChange('state', e.target.value)}
                        placeholder="Enter your state"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="zip">ZIP/Postal Code</Label>
                      <Input
                        id="zip"
                        value={formData.zip}
                        onChange={(e) => handleInputChange('zip', e.target.value)}
                        placeholder="Enter your ZIP code"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Select
                      value={formData.country}
                      onValueChange={(value) => handleInputChange('country', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Ghana">Ghana</SelectItem>
                        <SelectItem value="Nigeria">Nigeria</SelectItem>
                        <SelectItem value="Kenya">Kenya</SelectItem>
                        <SelectItem value="South Africa">South Africa</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* Step 3: Professional Information */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="occupation">Occupation</Label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="occupation"
                        value={formData.occupation}
                        onChange={(e) => handleInputChange('occupation', e.target.value)}
                        placeholder="Enter your occupation"
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="employer">Employer/Company</Label>
                      <Input
                        id="employer"
                        value={formData.employer}
                        onChange={(e) => handleInputChange('employer', e.target.value)}
                        placeholder="Enter your employer"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="work_phone">Work Phone</Label>
                      <Input
                        id="work_phone"
                        value={formData.work_phone}
                        onChange={(e) => handleInputChange('work_phone', e.target.value)}
                        placeholder="Enter your work phone"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="skills">Skills & Talents</Label>
                    <Textarea
                      id="skills"
                      value={formData.skills}
                      onChange={(e) => handleInputChange('skills', e.target.value)}
                      placeholder="List your skills and talents (comma-separated)"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="interests">Interests & Hobbies</Label>
                    <Textarea
                      id="interests"
                      value={formData.interests}
                      onChange={(e) => handleInputChange('interests', e.target.value)}
                      placeholder="Tell us about your interests and hobbies"
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {/* Step 4: Church Information */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="previous_church">Previous Church</Label>
                    <Input
                      id="previous_church"
                      value={formData.previous_church}
                      onChange={(e) => handleInputChange('previous_church', e.target.value)}
                      placeholder="Name of your previous church (if any)"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="how_did_you_hear">How did you hear about us?</Label>
                    <Select
                      value={formData.how_did_you_hear}
                      onValueChange={(value) => handleInputChange('how_did_you_hear', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select how you heard about us" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="friend">Friend/Family</SelectItem>
                        <SelectItem value="social_media">Social Media</SelectItem>
                        <SelectItem value="website">Website</SelectItem>
                        <SelectItem value="advertisement">Advertisement</SelectItem>
                        <SelectItem value="event">Event</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="baptism_status">Baptism Status</Label>
                      <Select
                        value={formData.baptism_status}
                        onValueChange={(value) => handleInputChange('baptism_status', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select baptism status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="baptized">Baptized</SelectItem>
                          <SelectItem value="not_baptized">Not Baptized</SelectItem>
                          <SelectItem value="interested">Interested in Baptism</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="baptism_date">Baptism Date</Label>
                      <Input
                        id="baptism_date"
                        type="date"
                        value={formData.baptism_date}
                        onChange={(e) => handleInputChange('baptism_date', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="membership_interest">Membership Interest</Label>
                    <Select
                      value={formData.membership_interest}
                      onValueChange={(value) => handleInputChange('membership_interest', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select membership interest" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full_member">Full Membership</SelectItem>
                        <SelectItem value="associate">Associate Member</SelectItem>
                        <SelectItem value="visitor">Regular Visitor</SelectItem>
                        <SelectItem value="exploring">Just Exploring</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Additional Notes</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => handleInputChange('notes', e.target.value)}
                      placeholder="Any additional information you'd like to share..."
                      rows={4}
                    />
                  </div>
                </div>
              )}

              {/* Step 5: Review & Submit */}
              {currentStep === 5 && (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Personal Information</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Name:</span> {formData.first_name} {formData.last_name}
                      </div>
                      <div>
                        <span className="font-medium">Email:</span> {formData.email}
                      </div>
                      <div>
                        <span className="font-medium">Phone:</span> {formData.phone || 'Not provided'}
                      </div>
                      <div>
                        <span className="font-medium">Date of Birth:</span> {formData.date_of_birth || 'Not provided'}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Address</h3>
                    <div className="text-sm">
                      <p>{formData.address || 'Not provided'}</p>
                      <p>{formData.city}, {formData.state} {formData.zip}</p>
                      <p>{formData.country}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Professional Information</h3>
                    <div className="text-sm space-y-1">
                      <p><span className="font-medium">Occupation:</span> {formData.occupation || 'Not provided'}</p>
                      <p><span className="font-medium">Employer:</span> {formData.employer || 'Not provided'}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Church Information</h3>
                    <div className="text-sm space-y-1">
                      <p><span className="font-medium">Previous Church:</span> {formData.previous_church || 'Not provided'}</p>
                      <p><span className="font-medium">Baptism Status:</span> {formData.baptism_status || 'Not provided'}</p>
                      <p><span className="font-medium">Membership Interest:</span> {formData.membership_interest || 'Not provided'}</p>
                    </div>
                  </div>

                  {/* Terms and Conditions */}
                  <div className="space-y-4 border-t pt-4">
                    <div className="space-y-3">
                      <div className="flex items-start space-x-2">
                        <Checkbox
                          id="agree_to_terms"
                          checked={formData.agree_to_terms}
                          onCheckedChange={(checked) => handleInputChange('agree_to_terms', checked as boolean)}
                        />
                        <Label htmlFor="agree_to_terms" className="text-sm">
                          I agree to the <a href="#" className="text-primary underline">Terms and Conditions</a> and 
                          <a href="#" className="text-primary underline"> Privacy Policy</a>
                        </Label>
                      </div>
                      <div className="flex items-start space-x-2">
                        <Checkbox
                          id="agree_to_communications"
                          checked={formData.agree_to_communications}
                          onCheckedChange={(checked) => handleInputChange('agree_to_communications', checked as boolean)}
                        />
                        <Label htmlFor="agree_to_communications" className="text-sm">
                          I agree to receive communications from the church via email and SMS
                        </Label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={prevStep}
                  disabled={currentStep === 1}
                >
                  Previous
                </Button>
                
                {currentStep < 5 ? (
                  <Button type="button" onClick={nextStep}>
                    Next
                  </Button>
                ) : (
                  <Button type="submit" disabled={loading}>
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Submitting...
                      </div>
                    ) : (
                      'Submit Application'
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  )
}






















