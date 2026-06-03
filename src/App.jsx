import React, { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell 
} from 'recharts';
import { Filter } from 'lucide-react';

const Dashboard = () => {
  const [allData, setAllData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [startYear, setStartYear] = useState('2012');
  const [endYear, setEndYear] = useState('2016');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Daftar pilihan tahun untuk filter
  const yearOptions = ['2012', '2013', '2014', '2015', '2016'];

  // 1. Mengambil data dari Public API World Bank
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(
          'https://api.worldbank.org/v2/country/US/indicator/SP.POP.TOTL?date=2012:2016&format=json'
        );
        if (!response.ok) {
          throw new Error('Gagal mengambil data dari server');
        }
        const result = await response.json();
        
        // Memproses data dan mengurutkannya dari tahun terlama
        const formattedData = result[1].map(item => ({
          year: item.date,
          population: item.value,
          // Tambahkan nama untuk keperluan label Pie Chart
          name: `Tahun ${item.date}` 
        })).reverse();

        setAllData(formattedData);
        setFilteredData(formattedData);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // 2. Menerapkan Filter berdasarkan Rentang Tahun
  useEffect(() => {
    if (allData.length > 0) {
      const filtered = allData.filter(item => {
        const year = parseInt(item.year);
        return year >= parseInt(startYear) && year <= parseInt(endYear);
      });
      setFilteredData(filtered);
    }
  }, [startYear, endYear, allData]);

  // Format angka populasi agar mudah dibaca (contoh: 314,339,099)
  const formatPopulation = (value) => {
    return new Intl.NumberFormat('id-ID').format(value);
  };

  // Palet warna untuk potongan Pie Chart
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (loading) return <div className="flex justify-center items-center h-screen font-semibold text-lg">Memuat data dari API...</div>;
  if (error) return <div className="text-red-500 text-center mt-10 font-medium">Error: {error}</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* HEADER */}
      <header className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">U.S. Population Dashboard</h1>
        <p className="text-gray-500 text-sm md:text-base">Visualisasi data tren populasi berdasarkan API World Bank</p>
      </header>

      {/* FILTER PANEL */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-8 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-center gap-2 text-gray-700 font-medium">
          <Filter size={18} />
          <span>Filter Tahun:</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500">Dari</label>
            <select 
              value={startYear} 
              onChange={(e) => setStartYear(e.target.value)}
              className="border border-gray-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {yearOptions.map(year => (
                <option key={year} value={year} disabled={parseInt(year) > parseInt(endYear)}>{year}</option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500">Sampai</label>
            <select 
              value={endYear} 
              onChange={(e) => setEndYear(e.target.value)}
              className="border border-gray-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {yearOptions.map(year => (
                <option key={year} value={year} disabled={parseInt(year) < parseInt(startYear)}>{year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* RESPONSIVE LAYOUT SYSTEM */}
      {/* Menggunakan CSS Grid: 1 Kolom di HP, otomatis menjadi 2 Kolom mulai dari layar Tablet ke atas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* KARTU 1: LINE CHART */}
        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col h-[400px]">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Tren Pertumbuhan Populasi</h2>
            <p className="text-xs text-gray-400">Tampilan berkala berbasis garis waktu</p>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredData} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="year" tickLine={false} />
                <YAxis 
                  tickFormatter={formatPopulation} 
                  domain={['dataMin - 1000000', 'dataMax + 1000000']}
                  tickLine={false}
                />
                <Tooltip formatter={(value) => [formatPopulation(value), 'Populasi']} />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="population" 
                  name="Total Populasi" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  activeDot={{ r: 8 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* KARTU 2: PIE CHART */}
        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col h-[400px]">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Proporsi Distribusi Tahunan</h2>
            <p className="text-xs text-gray-400">Komparasi nilai akumulatif dari tahun terpilih</p>
          </div>
          <div className="flex-1 min-h-0 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={filteredData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="population"
                >
                  {filteredData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [formatPopulation(value), 'Populasi']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;