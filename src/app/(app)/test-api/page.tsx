"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Box, Typography, Button, Card, CardContent, Stack } from "@mui/material";
import { jobsMetaAPI } from "@/lib/api-services";

export default function TestApiPage() {
  const [apiUrl, setApiUrl] = useState<string>("");

  useEffect(() => {
    // Get the API URL from environment
    setApiUrl(process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080");
  }, []);

  // Test API call
  const { data: countries, isLoading, error, refetch } = useQuery({
    queryKey: ["test", "countries"],
    queryFn: () => jobsMetaAPI.getCountries(),
    retry: 1,
  });

  const testLogin = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'superadmin@vrize.com',
          password: 'Vrize@1234'
        }),
        credentials: 'include'
      });
      const data = await response.json();
      console.log('Login Test:', data);
      
      if (data.token) {
        localStorage.setItem('vrize_token', data.token);
        alert('Login successful! Token saved.');
      } else {
        alert(`Login failed: ${JSON.stringify(data)}`);
      }
    } catch (err) {
      console.error('Login Test Error:', err);
      alert(`Login Test Error: ${err}`);
    }
  };

  const testApiConnection = async () => {
    try {
      // Get token from localStorage
      const token = localStorage.getItem('vrize_token');
      console.log('Token:', token);
      
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`${apiUrl}/api/jobs/meta/countries`, {
        headers,
        credentials: 'include'
      });
      const data = await response.json();
      console.log('Direct API Test:', data);
      alert(`API Test: ${response.status} - ${JSON.stringify(data).slice(0, 100)}...`);
    } catch (err) {
      console.error('API Test Error:', err);
      alert(`API Test Error: ${err}`);
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        API Test Page
      </Typography>
      
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            API Configuration
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Base URL: {apiUrl}
          </Typography>
          <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
            <Button 
              variant="contained" 
              onClick={testLogin}
            >
              Test Login
            </Button>
            <Button 
              variant="outlined" 
              onClick={testApiConnection}
            >
              Test API Connection
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            React Query Test
          </Typography>
          
          {isLoading && (
            <Typography color="info.main">Loading countries...</Typography>
          )}
          
          {error && (
            <Typography color="error">
              Error: {error.message}
            </Typography>
          )}
          
          {countries && (
            <Stack spacing={1}>
              <Typography variant="body2" color="success.main">
                ✅ Successfully loaded {countries.length} countries
              </Typography>
              <Typography variant="body2">
                First country: {countries[0]?.name || 'None'}
              </Typography>
            </Stack>
          )}
          
          <Button 
            variant="outlined" 
            onClick={() => refetch()}
            sx={{ mt: 2 }}
          >
            Refetch Data
          </Button>
        </CardContent>
      </Card>

      <Box sx={{ mt: 3 }}>
        <Typography variant="body2" color="text.secondary">
          Check browser console for detailed logs
        </Typography>
      </Box>
    </Box>
  );
}
