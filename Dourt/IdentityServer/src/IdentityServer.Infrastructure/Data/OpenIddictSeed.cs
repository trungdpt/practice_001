using Microsoft.Extensions.Logging;
using OpenIddict.Abstractions;

namespace Dourt.IdentityServer.Infrastructure.Data;

public class OpenIddictSeed
{
    public static async Task SeedAsync(
        IOpenIddictApplicationManager appManager,
        IOpenIddictScopeManager scopeManager,
        ILogger<OpenIddictSeed> logger)
    {
        if (await scopeManager.FindByNameAsync("admin-api") == null)
        {
            await scopeManager.CreateAsync(new OpenIddictScopeDescriptor
            {
                Name = "admin-api",
                DisplayName = "Admin API",
                Resources = { "admin-api" }
            });
            logger.LogInformation("Created scope: admin-api");
        }

        var angularClientId = "dourt-admin";
        var existing = await appManager.FindByClientIdAsync(angularClientId);
        if (existing != null)
            await appManager.DeleteAsync(existing);

        await appManager.CreateAsync(new OpenIddictApplicationDescriptor
        {
            ClientId = angularClientId,
            DisplayName = "Dourt Admin SPA",
            RedirectUris =
            {
                new Uri("http://localhost:4200/callback"),
                new Uri("http://localhost:4201/callback"),
            },
            PostLogoutRedirectUris =
            {
                new Uri("http://localhost:4200"),
                new Uri("http://localhost:4201"),
            },
            ClientType = OpenIddictConstants.ClientTypes.Public,
            Permissions =
            {
                OpenIddictConstants.Permissions.Endpoints.Token,
                OpenIddictConstants.Permissions.Endpoints.Authorization,
                OpenIddictConstants.Permissions.Endpoints.EndSession,
                OpenIddictConstants.Permissions.GrantTypes.AuthorizationCode,
                OpenIddictConstants.Permissions.GrantTypes.Password,
                OpenIddictConstants.Permissions.GrantTypes.RefreshToken,
                OpenIddictConstants.Permissions.ResponseTypes.Code,
                OpenIddictConstants.Permissions.Scopes.Email,
                OpenIddictConstants.Permissions.Scopes.Profile,
                OpenIddictConstants.Permissions.Scopes.Roles,
                OpenIddictConstants.Permissions.Prefixes.Scope + "admin-api"
            },
            Requirements =
            {
                OpenIddictConstants.Requirements.Features.ProofKeyForCodeExchange
            }
        });
        logger.LogInformation("Created client: {ClientId}", angularClientId);

        if (await appManager.FindByClientIdAsync("openme-client") is null)
        {
            await appManager.CreateAsync(new OpenIddictApplicationDescriptor
            {
                ClientId = "openme-client",
                DisplayName = "OpenMe Client",
                ClientType = OpenIddictConstants.ClientTypes.Public,
                Permissions =
                {
                    OpenIddictConstants.Permissions.Endpoints.Authorization,
                    OpenIddictConstants.Permissions.Endpoints.EndSession,
                    OpenIddictConstants.Permissions.Endpoints.Token,
                    OpenIddictConstants.Permissions.GrantTypes.AuthorizationCode,
                    OpenIddictConstants.Permissions.GrantTypes.RefreshToken,
                    OpenIddictConstants.Permissions.ResponseTypes.Code,
                    OpenIddictConstants.Permissions.Prefixes.Scope + "openid",
                    OpenIddictConstants.Permissions.Prefixes.Scope + "profile",
                    OpenIddictConstants.Permissions.Prefixes.Scope + "email",
                    OpenIddictConstants.Permissions.Prefixes.Scope + "roles",
                    OpenIddictConstants.Permissions.Prefixes.Scope + "offline_access",
                    OpenIddictConstants.Permissions.Prefixes.Scope + "admin-api",
                },
                RedirectUris =
                {
                    new Uri("http://localhost:4200"),
                },
                PostLogoutRedirectUris =
                {
                    new Uri("http://localhost:4200"),
                },
                Requirements =
                {
                    OpenIddictConstants.Requirements.Features.ProofKeyForCodeExchange,
                },
            });
        }
    }
}
