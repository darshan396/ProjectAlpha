import asyncio
import shutil
from getpass import getpass
from pathlib import Path
from urllib.parse import quote

import aiomysql
from dotenv import set_key

BACKEND = Path(__file__).resolve().parents[1]
ENV = BACKEND / ".env"
DB_NAME = "alpha_db"


async def main():
    user = input("MySQL user [root]: ") or "root"
    password = getpass("MySQL password: ")

    conn = await aiomysql.connect(host="localhost", port=3306, user=user, password=password)
    async with conn.cursor() as cursor:
        await cursor.execute(f"CREATE DATABASE IF NOT EXISTS {DB_NAME} CHARACTER SET utf8mb4")
    await conn.ensure_closed()

    if not ENV.exists():
        shutil.copy(BACKEND / ".env.example", ENV)

    url = (
        f"mysql+aiomysql://{quote(user, safe='')}:{quote(password, safe='')}"
        f"@localhost:3306/{DB_NAME}"
    )
    set_key(ENV, "DATABASE_URL", url)

    print(f"Database '{DB_NAME}' is ready and .env is updated.")


if __name__ == "__main__":
    asyncio.run(main())