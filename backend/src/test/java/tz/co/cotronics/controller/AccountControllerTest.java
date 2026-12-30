package tz.co.cotronics.controller;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import tz.co.cotronics.config.RateLimitService;
import tz.co.cotronics.entity.AdminUser;
import tz.co.cotronics.repository.AdminUserRepository;
import tz.co.cotronics.security.*;

class AccountControllerTest {
    @Test void verifyBothInboxesAndConsumeEachCodeOnce() {
        var users = mock(AdminUserRepository.class);
        var auth = mock(Authentication.class);
        var encoder = new BCryptPasswordEncoder(4);
        var mail = mock(PasswordResetNotifier.class);
        var code = new AtomicReference<String>();
        doAnswer(call -> {code.set(call.getArgument(1));return null;}).when(mail).sendChangeCode(anyString(),anyString(),anyBoolean());
        var session = new MockHttpSession();
        var user = new AdminUser();
        user.setEmail("before@example.org");
        user.setActive(true);
        user.setId(42L);
        user.setPasswordHash(encoder.encode("current password"));
        when(auth.getName()).thenReturn(user.getEmail());
        when(users.findByEmailIgnoreCase(user.getEmail())).thenReturn(Optional.of(user));
        var clock = mock(java.time.Clock.class);
        var now = java.time.Instant.now();
        when(clock.instant()).thenReturn(now);
        var account = new AccountController(users,encoder,mail,new RateLimitService(),mock(AuditService.class),clock);
        var request = new AccountController.Start("after@example.org","current password");
        account.start(request,auth,session);
        verify(mail).sendChangeCode(eq(user.getEmail()),anyString(),eq(false));
        var first = new AccountController.Verify(code.get());
        when(clock.instant()).thenReturn(now.plusSeconds(601));
        assertThrows(IllegalArgumentException.class,()->account.verify(first,auth,session));
        account.start(request,auth,session);
        for(int i=0;i<5;i++)
            assertThrows(IllegalArgumentException.class,()->account.verify(new AccountController.Verify("invalid"),auth,session));
        assertThrows(IllegalArgumentException.class,()->account.verify(new AccountController.Verify(code.get()),auth,session));
        account.start(request,auth,session);
        account.verify(new AccountController.Verify(code.get()),auth,session);
        verify(mail).sendChangeCode(eq(request.email()),anyString(),eq(true));
        assertEquals("before@example.org",user.getEmail());
        assertThrows(IllegalArgumentException.class,()->account.verify(first,auth,new MockHttpSession()));
        assertThrows(IllegalArgumentException.class,()->account.verify(new AccountController.Verify("invalid"),auth,session));
        account.verify(new AccountController.Verify(code.get()),auth,session);
        assertEquals(request.email(),user.getEmail());
        assertTrue(session.isInvalid());
    }

    @Test void mapsUsePlaceOrPinAndRejectUntrustedHosts() {
        assertTrue(MapLocation.embed("https://www.google.com/maps/place/Dodoma").contains("q=Dodoma"));
        assertTrue(MapLocation.embed("https://www.google.com/maps/place/Shop/@1,2,17z/data=!3d-6.1!4d35.7").contains("-6.1%2C35.7"));
        assertThrows(IllegalArgumentException.class,()->MapLocation.embed("https://example.org/maps?q=Dodoma"));
    }
}
