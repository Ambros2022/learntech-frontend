'use client'

import React, { useState, useCallback, useEffect, useRef } from 'react'
import CardComponent from './CardComponent'
import styles from './ExploreSection.module.css'

type Tab = 'Colleges' | 'Courses' | 'Exams'

export interface ExploreItem {
  id: number
  name: string
  slug: string
  logo: string
  uniqueCollegeCount?: number
}

interface ExploreSectionProps {
  initialData?: ExploreItem[]
  initialTotalItems?: number
}

const ENDPOINTS: Record<Tab, string> = {
  Colleges: 'api/website/explorecollege/get?orderby=asc&columnname=listing_order',
  Courses: 'api/website/explorecourses/get?orderby=asc&columnname=listing_order',
  Exams: 'api/website/exploreexam/get?orderby=asc&columnname=listing_order',
}

const PAGE_SIZE = 18

export default function ExploreSection({
  initialData = [],
  initialTotalItems = 0,
}: ExploreSectionProps) {
  const [activeTab, setActiveTab] = useState<Tab>('Colleges')
  const [data, setData] = useState<ExploreItem[]>(initialData)
  const [totalItems, setTotalItems] = useState(initialTotalItems)
  const [size, setSize] = useState(PAGE_SIZE)
  const abortRef = useRef<AbortController | null>(null)
  const hasHydratedInitial = useRef(initialData.length > 0)

  const fetchData = useCallback(async (tab: Tab, pageSize: number) => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URI}${ENDPOINTS[tab]}&page=1&size=${pageSize}`,
        { signal: abortRef.current.signal } as RequestInit,
      )
      if (!res.ok) return
      const json = await res.json()
      setData(json?.data ?? [])
      setTotalItems(json?.totalItems ?? 0)
    } catch (err: any) {
      if (err.name !== 'AbortError') console.error(err)
    }
  }, [])

  useEffect(() => {
    // Skip initial fetch when server-rendered Colleges data is already present
    if (hasHydratedInitial.current && activeTab === 'Colleges' && size === PAGE_SIZE) {
      hasHydratedInitial.current = false
      return
    }
    fetchData(activeTab, size)
  }, [activeTab, size, fetchData])

  const handleTabChange = useCallback((tab: Tab) => {
    hasHydratedInitial.current = false
    setActiveTab(tab)
    setSize(PAGE_SIZE)
  }, [])

  return (
    <>
      <div className="d-flex exploreNav justify-content-center mb-4" role="tablist">
        {(['Colleges', 'Courses', 'Exams'] as Tab[]).map(tab => (
          <button
            key={tab}
            type="button"
            className={`btn ${activeTab === tab ? 'active' : ''} ${styles.tabBtn}`}
            onClick={() => handleTabChange(tab)}
            role="tab"
            aria-selected={activeTab === tab}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="row">
        {data.map(item => (
          <CardComponent
            key={item.id}
            title={item.name}
            imageSrc={`${process.env.NEXT_PUBLIC_IMG_URL}/${item.logo}`}
            count={item.uniqueCollegeCount ?? undefined}
            activeTab={activeTab}
            itemId={item.id}
            slug={item.slug}
          />
        ))}
      </div>

      {totalItems > data.length && (
        <div className="text-center mt-4">
          <button
            className="btn viewMoreCollegeBtn"
            onClick={() => setSize(s => s + 6)}
          >
            View More
          </button>
        </div>
      )}
    </>
  )
}
