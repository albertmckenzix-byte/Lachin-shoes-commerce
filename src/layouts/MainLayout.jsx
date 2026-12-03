import AnnouncementBar from '../components/AnnouncementBar'
import Header from '../components/Header'
import MenuDrawer from '../components/MenuDrawer'
import FavoritesDrawer from '../components/FavoritesDrawer'
import ContactFooter from '../components/ContactFooter'
import { Outlet } from 'react-router-dom'

export default function MainLayout() {
  return (
    <div dir="rtl" className="pt-[28px] sm:pt-[24px]">
      <AnnouncementBar />
      <Header />
      <MenuDrawer />
      <FavoritesDrawer />
      <Outlet />
      <ContactFooter />
    </div>
  )
}