import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import { AdminLayout, ClientLayout, PublicLayout } from './components/Layouts'
import { About, ArticleDetail, Articles, Contact, Home, Legal, NotFound, Services } from './pages/Public'
import { Activate, Login } from './pages/Auth'
import { AddWine, Catalogue, WineDetail } from './pages/ClientCave'
import { Dashboard, Journal, Profil } from './pages/Client'
import {
  AdminDashboard, AllSoirees, AllWineRequests, Client360Layout, ClientWineRequests, ClientConsumption, ClientJournal, ClientNotes, ClientSoirees, ClientSummary, Clients,
  Contacts, Content,
} from './pages/Admin'

const ClientBase = () => '/ma-cave'
function AdminCatalogue() { const { clientId } = useParams(); return <Catalogue base={`/admin/clients/${clientId}`} title="Cave du client" /> }
function AdminAdd() { const { clientId } = useParams(); return <AddWine base={`/admin/clients/${clientId}`} /> }
function AdminWine() { const { clientId } = useParams(); return <WineDetail base={`/admin/clients/${clientId}`} /> }

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="qui-suis-je" element={<About />} />
        <Route path="services" element={<Services />} />
        <Route path="services/:slug" element={<Navigate to="/services" replace />} />
        <Route path="articles" element={<Articles />} />
        <Route path="articles/:slug" element={<ArticleDetail />} />
        <Route path="evenements/*" element={<Navigate to="/" replace />} />
        <Route path="contact" element={<Contact />} />
        <Route path="legal/:page" element={<Legal />} />
        <Route path="connexion" element={<Login />} />
        <Route path="activer" element={<Activate />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="ma-cave" element={<ClientLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="catalogue" element={<Catalogue base={ClientBase()} />} />
        <Route path="ajouter" element={<AddWine base={ClientBase()} />} />
        <Route path="vin/:lineId" element={<WineDetail base={ClientBase()} />} />
        <Route path="journal" element={<Journal />} />
        <Route path="soirees/*" element={<Navigate to="/ma-cave" replace />} />
        <Route path="profil" element={<Profil />} />
      </Route>

      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="clients" element={<Clients />} />
        <Route path="clients/:clientId" element={<Client360Layout />}>
          <Route index element={<ClientSummary />} />
          <Route path="catalogue" element={<AdminCatalogue />} />
          <Route path="ajouter" element={<AdminAdd />} />
          <Route path="vin/:lineId" element={<AdminWine />} />
          <Route path="consommation" element={<ClientConsumption />} />
          <Route path="vins" element={<ClientWineRequests />} />
          <Route path="soirees" element={<ClientSoirees />} />
          <Route path="notes" element={<ClientNotes />} />
          <Route path="journal" element={<ClientJournal />} />
        </Route>
        <Route path="soirees" element={<AllSoirees />} />
        <Route path="vins" element={<AllWineRequests />} />
        <Route path="contacts" element={<Contacts />} />
        <Route path="contenu" element={<Content />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  )
}
