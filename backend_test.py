#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Super Admin Dashboard
Tests all API endpoints with proper error handling and validation
"""

import requests
import json
import sys
import os
from datetime import datetime

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://super-dashboard.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

class APITester:
    def __init__(self):
        self.results = []
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json',
            'User-Agent': 'Backend-Tester/1.0'
        })
    
    def log_result(self, endpoint, method, status, success, message, response_data=None):
        """Log test result"""
        result = {
            'endpoint': endpoint,
            'method': method,
            'status_code': status,
            'success': success,
            'message': message,
            'timestamp': datetime.now().isoformat(),
            'response_data': response_data
        }
        self.results.append(result)
        
        status_icon = "✅" if success else "❌"
        print(f"{status_icon} {method} {endpoint} - {message}")
        if not success and response_data:
            print(f"   Response: {response_data}")
    
    def test_get_endpoint(self, endpoint, expected_fields=None, params=None):
        """Test GET endpoint"""
        try:
            url = f"{API_BASE}/{endpoint}" if endpoint else API_BASE
            response = self.session.get(url, params=params, timeout=10)
            
            # Check if response is JSON
            try:
                data = response.json()
            except json.JSONDecodeError:
                self.log_result(endpoint, 'GET', response.status_code, False, 
                              f"Invalid JSON response", response.text[:200])
                return False
            
            # Check status code
            if response.status_code != 200:
                self.log_result(endpoint, 'GET', response.status_code, False, 
                              f"HTTP {response.status_code}", data)
                return False
            
            # Check expected fields if provided
            if expected_fields:
                missing_fields = [field for field in expected_fields if field not in data]
                if missing_fields:
                    self.log_result(endpoint, 'GET', response.status_code, False, 
                                  f"Missing fields: {missing_fields}", data)
                    return False
            
            # Check CORS headers
            cors_headers = ['Access-Control-Allow-Origin', 'Access-Control-Allow-Methods']
            missing_cors = [h for h in cors_headers if h not in response.headers]
            if missing_cors:
                print(f"   Warning: Missing CORS headers: {missing_cors}")
            
            self.log_result(endpoint, 'GET', response.status_code, True, 
                          f"Success - returned {len(str(data))} chars", 
                          data if len(str(data)) < 500 else f"Large response ({len(str(data))} chars)")
            return True
            
        except requests.exceptions.RequestException as e:
            self.log_result(endpoint, 'GET', 0, False, f"Request failed: {str(e)}")
            return False
    
    def test_post_endpoint(self, endpoint, payload, expected_status=200):
        """Test POST endpoint"""
        try:
            url = f"{API_BASE}/{endpoint}"
            response = self.session.post(url, json=payload, timeout=10)
            
            # Check if response is JSON
            try:
                data = response.json()
            except json.JSONDecodeError:
                self.log_result(endpoint, 'POST', response.status_code, False, 
                              f"Invalid JSON response", response.text[:200])
                return False
            
            # Check status code
            if response.status_code != expected_status:
                self.log_result(endpoint, 'POST', response.status_code, False, 
                              f"Expected {expected_status}, got {response.status_code}", data)
                return False
            
            # Check CORS headers
            cors_headers = ['Access-Control-Allow-Origin', 'Access-Control-Allow-Methods']
            missing_cors = [h for h in cors_headers if h not in response.headers]
            if missing_cors:
                print(f"   Warning: Missing CORS headers: {missing_cors}")
            
            self.log_result(endpoint, 'POST', response.status_code, True, 
                          f"Success - payload accepted", data)
            return True
            
        except requests.exceptions.RequestException as e:
            self.log_result(endpoint, 'POST', 0, False, f"Request failed: {str(e)}")
            return False
    
    def test_options_endpoint(self, endpoint):
        """Test OPTIONS endpoint for CORS preflight"""
        try:
            url = f"{API_BASE}/{endpoint}" if endpoint else API_BASE
            response = self.session.options(url, timeout=10)
            
            if response.status_code != 200:
                self.log_result(endpoint, 'OPTIONS', response.status_code, False, 
                              f"CORS preflight failed")
                return False
            
            # Check CORS headers
            required_cors = ['Access-Control-Allow-Origin', 'Access-Control-Allow-Methods', 'Access-Control-Allow-Headers']
            missing_cors = [h for h in required_cors if h not in response.headers]
            if missing_cors:
                self.log_result(endpoint, 'OPTIONS', response.status_code, False, 
                              f"Missing CORS headers: {missing_cors}")
                return False
            
            self.log_result(endpoint, 'OPTIONS', response.status_code, True, 
                          "CORS preflight successful")
            return True
            
        except requests.exceptions.RequestException as e:
            self.log_result(endpoint, 'OPTIONS', 0, False, f"Request failed: {str(e)}")
            return False
    
    def run_comprehensive_tests(self):
        """Run all backend API tests"""
        print(f"🚀 Starting comprehensive backend API tests for: {API_BASE}")
        print("=" * 80)
        
        # Test 1: Basic API info endpoint
        print("\n📋 Testing Basic API Info...")
        self.test_get_endpoint("", expected_fields=['message', 'version', 'endpoints'])
        
        # Test 2: Admin metrics endpoint
        print("\n📊 Testing Admin Metrics...")
        expected_metrics = ['active_universities', 'registered_students', 'verified_passports', 
                          'pending_verifications', 'ai_verified_percent']
        self.test_get_endpoint("admin/metrics", expected_fields=expected_metrics)
        
        # Test 3: Recent verifications endpoint
        print("\n🔍 Testing Recent Verifications...")
        self.test_get_endpoint("admin/verifications", params={'limit': 10})
        self.test_get_endpoint("admin/verifications", params={'limit': 5})
        
        # Test 4: State-wise data endpoint
        print("\n🗺️ Testing State-wise Data...")
        self.test_get_endpoint("admin/states")
        
        # Test 5: User management endpoint
        print("\n👥 Testing User Management...")
        self.test_get_endpoint("admin/users")
        
        # Test 6: Student records endpoint
        print("\n🎓 Testing Student Records...")
        self.test_get_endpoint("admin/students")
        
        # Test 7: Analytics endpoint
        print("\n📈 Testing Analytics Data...")
        expected_analytics = ['employability_trend', 'verification_stats', 'ai_verification_trend']
        self.test_get_endpoint("admin/analytics", expected_fields=expected_analytics)
        
        # Test 8: Export endpoint
        print("\n📤 Testing Export Functionality...")
        self.test_get_endpoint("admin/export", params={'type': 'csv', 'table': 'students'})
        self.test_get_endpoint("admin/export", params={'type': 'xlsx', 'table': 'users'})
        
        # Test 9: Session endpoint
        print("\n🔐 Testing Session Management...")
        self.test_get_endpoint("auth/session")
        
        # Test 10: POST endpoints
        print("\n📝 Testing POST Endpoints...")
        
        # Test verification endpoint
        verify_payload = {
            "targetId": "passport-123",
            "targetTable": "skill_passports",
            "action": "verify",
            "note": "Test verification"
        }
        self.test_post_endpoint("admin/verify", verify_payload)
        
        # Test user suspension endpoint
        suspend_payload = {
            "userId": "user-456",
            "reason": "Test suspension"
        }
        self.test_post_endpoint("admin/suspend-user", suspend_payload)
        
        # Test authentication endpoint
        auth_payload = {
            "email": "admin@rareminds.com",
            "password": "testpassword123"
        }
        self.test_post_endpoint("auth/login", auth_payload)
        
        # Test invalid credentials
        invalid_auth_payload = {
            "email": "invalid@test.com",
            "password": "wrongpassword"
        }
        self.test_post_endpoint("auth/login", invalid_auth_payload, expected_status=401)
        
        # Test Zoho integration sync
        self.test_post_endpoint("admin/integrations/zoho/sync", {})
        
        # Test 11: CORS preflight requests
        print("\n🌐 Testing CORS Preflight...")
        self.test_options_endpoint("")
        self.test_options_endpoint("admin/metrics")
        self.test_options_endpoint("admin/verify")
        
        # Test 12: Error handling
        print("\n❌ Testing Error Handling...")
        self.test_get_endpoint("nonexistent/endpoint")
        
        # Test invalid POST data
        try:
            url = f"{API_BASE}/admin/verify"
            response = self.session.post(url, data="invalid json", timeout=10)
            if response.status_code == 500:
                self.log_result("admin/verify", 'POST', response.status_code, True, 
                              "Correctly handled invalid JSON")
            else:
                self.log_result("admin/verify", 'POST', response.status_code, False, 
                              "Did not handle invalid JSON properly")
        except Exception as e:
            self.log_result("admin/verify", 'POST', 0, False, f"Error testing invalid JSON: {str(e)}")
        
        # Generate summary
        self.generate_summary()
    
    def generate_summary(self):
        """Generate test summary"""
        print("\n" + "=" * 80)
        print("📋 TEST SUMMARY")
        print("=" * 80)
        
        total_tests = len(self.results)
        passed_tests = len([r for r in self.results if r['success']])
        failed_tests = total_tests - passed_tests
        
        print(f"Total Tests: {total_tests}")
        print(f"Passed: {passed_tests} ✅")
        print(f"Failed: {failed_tests} ❌")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if failed_tests > 0:
            print(f"\n❌ FAILED TESTS:")
            for result in self.results:
                if not result['success']:
                    print(f"   • {result['method']} {result['endpoint']}: {result['message']}")
        
        # Check for critical issues
        critical_endpoints = ['', 'admin/metrics', 'admin/verifications', 'auth/login']
        critical_failures = [r for r in self.results if not r['success'] and 
                           any(r['endpoint'] == ep for ep in critical_endpoints)]
        
        if critical_failures:
            print(f"\n🚨 CRITICAL FAILURES DETECTED:")
            for failure in critical_failures:
                print(f"   • {failure['method']} {failure['endpoint']}: {failure['message']}")
        
        # Save detailed results
        with open('/app/backend_test_results.json', 'w') as f:
            json.dump(self.results, f, indent=2)
        
        print(f"\n📄 Detailed results saved to: /app/backend_test_results.json")
        
        return passed_tests, failed_tests, critical_failures

def main():
    """Main test execution"""
    print("🔧 Super Admin Dashboard Backend API Tester")
    print(f"🌐 Testing API at: {API_BASE}")
    print(f"⏰ Started at: {datetime.now().isoformat()}")
    
    tester = APITester()
    tester.run_comprehensive_tests()
    
    # Return appropriate exit code
    passed, failed, critical = tester.generate_summary()
    if critical:
        print("\n🚨 Exiting with error due to critical failures")
        sys.exit(1)
    elif failed > 0:
        print(f"\n⚠️ Some tests failed but no critical issues")
        sys.exit(0)
    else:
        print(f"\n🎉 All tests passed successfully!")
        sys.exit(0)

if __name__ == "__main__":
    main()