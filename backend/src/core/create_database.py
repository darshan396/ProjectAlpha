import mysql.connector

connection = mysql.connector.connect(
    host = "localhost",
    user = "root",
    password = "1234"
)

cursor = connection.cursor()
cursor.execute("CREATE DATABASE IF NOT EXISTS demodb")

print("Database connected successfully.")
cursor.close()
connection.close()