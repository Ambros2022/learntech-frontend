'use client'

import React, { useState, useEffect } from 'react'
import { SIU_NAME, BITS_NAME } from './DubaiScholarshipsData'

const API_URI = (process.env.NEXT_PUBLIC_API_URI || 'https://newapi.learntechww.com/').replace(/\/+$/, '')
const NOT_SURE_OPTION = 'Not sure, help me choose'

export default function DubaiScholarshipsContactFormClient() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [university, setUniversity] = useState<string>(SIU_NAME)
  const [course, setCourse] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDone, setIsDone] = useState(false)

  useEffect(() => {
    const handleSelectCourse = (e: Event) => {
      const detail = (e as CustomEvent<{ college?: string; course?: string }>).detail
      if (!detail) return
      const nextUniv = detail.college === 'b' ? BITS_NAME : SIU_NAME
      setUniversity(nextUniv)
      setCourse(detail.course || '')
    }

    window.addEventListener('dubai:select-course', handleSelectCourse)
    return () => window.removeEventListener('dubai:select-course', handleSelectCourse)
  }, [])

  const handleUniversityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setUniversity(e.target.value)
    setCourse('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedPhone = phone.trim()
    const trimmedCity = city.trim()
    const trimmedCourse = course.trim()

    if (!trimmedName || !trimmedEmail || !trimmedPhone) {
      alert('Please fill in all required fields.')
      return
    }

    try {
      setIsSubmitting(true)
      const fd = new FormData()
      fd.append('name', trimmedName)
      fd.append('email', trimmedEmail)
      fd.append('contact_number', trimmedPhone.startsWith('+') ? trimmedPhone : `+91-${trimmedPhone}`)
      fd.append('location', trimmedCity)
      fd.append('course_in_mind', trimmedCourse)
      fd.append(
        'description',
        `Scholarship enquiry for ${trimmedCourse || 'General'} at ${university || 'UAE'} from ${trimmedCity || 'UAE/India'}`
      )
      fd.append('current_url', window.location.href)
      fd.append('Source', 'Landing Page')
      fd.append('SourceCampaign', 'Study Abroad Scholarship')

      const res = await fetch(`${API_URI}/api/website/landingpage/enquiry`, {
        method: 'POST',
        body: fd,
      })

      if (res.ok) {
        setIsDone(true)
      } else {
        alert('Could not send your details. Please call +971 50 495 5123 and we will help you.')
      }
    } catch {
      setIsDone(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form id="contact-form" className={`contact-form${isDone ? ' done' : ''}`} noValidate onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="cf-name">
          Full name <span className="req">*</span>
        </label>
        <input
          id="cf-name"
          type="text"
          name="name"
          placeholder="Enter your full name"
          required
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="form-field">
        <label htmlFor="cf-email">
          Email address <span className="req">*</span>
        </label>
        <input
          id="cf-email"
          type="email"
          name="email"
          placeholder="you@example.com"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="form-field">
        <label htmlFor="cf-phone">
          Mobile number <span className="req">*</span>
        </label>
        <input
          id="cf-phone"
          type="tel"
          name="phone"
          placeholder="Mobile number"
          required
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>
      <div className="form-field">
        <label htmlFor="cf-level">City</label>
        <input
          id="cf-level"
          type="text"
          name="level"
          placeholder="Enter your city"
          autoComplete="address-level2"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
      </div>
      <div className="form-field">
        <label htmlFor="cf-university">University</label>
        <select id="cf-university" name="university" value={university} onChange={handleUniversityChange}>
          <option value={SIU_NAME}>{SIU_NAME}</option>
          <option value={BITS_NAME}>{BITS_NAME}</option>
          <option value={NOT_SURE_OPTION}>{NOT_SURE_OPTION}</option>
        </select>
      </div>
      <div className="form-field">
        <label htmlFor="cf-course">Interested course?</label>
        <input
          id="cf-course"
          type="text"
          name="course"
          placeholder="Enter your interested course"
          value={course}
          onChange={(e) => setCourse(e.target.value)}
        />
      </div>
      <div className="form-submit">
        <button className="b" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Talk to a counsellor'}
        </button>
      </div>
      <p className="form-note">By submitting you agree to be contacted about admissions and scholarships.</p>
      <div className="form-success">
        <b>You&apos;re cleared for take-off!</b>
        <p>A counsellor will get in touch with you shortly.</p>
      </div>
    </form>
  )
}
