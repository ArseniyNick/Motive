import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { SearchUsers } from '@/components/search-users';

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <main className="flex-1 container max-w-2xl mx-auto py-8 px-4">
        <h1 className="text-2xl font-semibold mb-6">Поиск пользователей</h1>
        <p className="text-muted-foreground mb-6">
          Введите имя — вы увидите профили пользователей и товары, которые они выставили на продажу.
        </p>
        <SearchUsers />
      </main>
      <Footer />
    </div>
  );
}
